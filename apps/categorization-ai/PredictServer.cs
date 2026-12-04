using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Serilog;
using Serilog.Events;
using YnabCategoryAi.ML;

namespace YnabCategoryAi;

public static class PredictServer
{
  private static readonly JsonSerializerOptions JsonOptions = new()
  {
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    Converters = { new JsonStringEnumConverter() },
  };

  public static async Task<int> RunAsync(string[] args)
  {
    SessionLog.Start(jsonStdout: false);

    try
    {
      IConfiguration config = new ConfigurationBuilder()
        .SetBasePath(Directory.GetCurrentDirectory())
        .AddJsonFile("appsettings.json", optional: true)
        .AddJsonFile("appsettings.Local.json", optional: true)
        .AddEnvironmentVariables()
        .Build();

      Configuration.ServerSettings serverSettings =
        config.GetSection("Server").Get<Configuration.ServerSettings>()
        ?? new Configuration.ServerSettings();

      bool forceRetrain = args.Contains("--force", StringComparer.OrdinalIgnoreCase);

      // Must run before CreateAsync: the models are gitignored, so a container built from a git
      // clone has none on disk, and Train() would otherwise retrain from scratch on every boot.
      // No-ops unless ModelStorage__Enabled is set (the local development path).
      await Configuration.ModelStorageBootstrap.EnsureModelsAsync(config);

      Log.Information("Warming scoring session...");
      ScoringSession session = await ScoringSession.CreateAsync(config, forceRetrain, Console.Out);
      Log.Information("Scoring session ready (model signature {Signature})", session.ModelSignature);

      WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
      builder.WebHost.UseUrls($"http://0.0.0.0:{serverSettings.Port}");
      builder.Services.AddSingleton(session);
      // Route ASP.NET Core's logging into the Serilog logger SessionLog built, instead of the
      // default console logger, whose multi-line output Serilog would otherwise re-wrap line by line.
      builder.Services.AddSerilog();

      WebApplication app = builder.Build();

      // One line per request. The container health check fires every 30s, so it is logged at
      // Verbose, below SessionLog's minimum, and never written.
      app.UseSerilogRequestLogging(options =>
        options.GetLevel = (context, _, exception) =>
          exception is not null || context.Response.StatusCode >= StatusCodes.Status500InternalServerError
            ? LogEventLevel.Error
            : context.Request.Path.StartsWithSegments("/health")
              ? LogEventLevel.Verbose
              : LogEventLevel.Information);

      app.MapGet("/health", (ScoringSession scoringSession) =>
        Results.Json(new
        {
          ready = true,
          modelSignature = scoringSession.ModelSignature,
        }));

      app.MapPost("/predict", async (PredictRequest request, ScoringSession scoringSession) =>
      {
        if (request.TransactionIds is null || request.TransactionIds.Count == 0)
        {
          return Results.BadRequest(new { error = "transactionIds must be a non-empty array" });
        }

        try
        {
          PredictJsonPayload payload = await scoringSession.PredictAsync(
            request.TransactionIds,
            request.Llm ?? false,
            Console.Out);
          return Results.Json(payload, JsonOptions);
        }
        catch (Exception exception)
        {
          Log.Error(exception, "Predict request failed");
          return Results.Problem(
            detail: exception.Message,
            statusCode: StatusCodes.Status500InternalServerError);
        }
      });

      app.MapPost("/reload", async (ReloadRequest? request, ScoringSession scoringSession) =>
      {
        try
        {
          await scoringSession.ReloadAsync(request?.ForceRetrain ?? false, Console.Out);
          return Results.Json(new
          {
            reloaded = true,
            modelSignature = scoringSession.ModelSignature,
          });
        }
        catch (Exception exception)
        {
          Log.Error(exception, "Reload request failed");
          return Results.Problem(
            detail: exception.Message,
            statusCode: StatusCodes.Status500InternalServerError);
        }
      });

      app.MapGet("/periodic-series", async (ScoringSession scoringSession) =>
      {
        try
        {
          PeriodicSeriesListPayload payload = await scoringSession.ListPeriodicSeriesAsync();
          return Results.Json(payload, JsonOptions);
        }
        catch (Exception exception)
        {
          Log.Error(exception, "Periodic series list failed");
          return Results.Problem(
            detail: exception.Message,
            statusCode: StatusCodes.Status500InternalServerError);
        }
      });

      await using (session)
      {
        app.Run();
      }

      return 0;
    }
    catch (Exception exception)
    {
      Log.Fatal(exception, "Warm scorer failed to start");
      return 1;
    }
    finally
    {
      await SessionLog.ShutdownAsync();
    }
  }

  private sealed record PredictRequest(IReadOnlyList<string>? TransactionIds, bool? Llm);

  private sealed record ReloadRequest(bool? ForceRetrain);
}
