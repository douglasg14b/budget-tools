using System.Text;
using System.Text.Json;
using Serilog;
using Serilog.Core;
using Serilog.Events;
using Serilog.Parsing;
using Xunit;
using Xunit.Abstractions;

namespace YnabCategoryAi.Tests;

public sealed class JsonLogFormatterTests
{
    private static readonly string[] AllowedKeys = ["time", "level", "message", "logger", "context", "error"];
    private static readonly DateTimeOffset Timestamp = new(2026, 12, 4, 21, 48, 38, 995, TimeSpan.FromHours(-5));

    private readonly ITestOutputHelper _output;

    public JsonLogFormatterTests(ITestOutputHelper output)
    {
        _output = output;
    }

    [Fact]
    public void PlainMessageWithProperties()
    {
        JsonElement root = FormatOne(Event(LogEventLevel.Information, "Scored {Count} rows in {Ms} ms", null,
            ("Count", new ScalarValue(12)), ("Ms", new ScalarValue(3.5))));

        Assert.Equal("2026-12-05T02:48:38.995Z", root.GetProperty("time").GetString());
        Assert.Equal("info", root.GetProperty("level").GetString());
        Assert.Equal("Scored 12 rows in 3.5 ms", root.GetProperty("message").GetString());
        Assert.Equal(12, root.GetProperty("context").GetProperty("Count").GetInt32());
        Assert.Equal(3.5, root.GetProperty("context").GetProperty("Ms").GetDouble());
        Assert.False(root.TryGetProperty("logger", out _));
        Assert.False(root.TryGetProperty("error", out _));
    }

    [Fact]
    public void StringPropertyIsNotQuotedInMessageButIsAStringInContext()
    {
        JsonElement root = FormatOne(Event(LogEventLevel.Information, "Session log {Path}", null,
            ("Path", new ScalarValue("/app/logs/last-session.log"))));

        Assert.Equal("Session log /app/logs/last-session.log", root.GetProperty("message").GetString());
        Assert.Equal("/app/logs/last-session.log", root.GetProperty("context").GetProperty("Path").GetString());
    }

    [Fact]
    public void SourceContextBecomesLoggerAndLeavesContext()
    {
        JsonElement root = FormatOne(Event(LogEventLevel.Information, "Now listening on: {Address}", null,
            ("SourceContext", new ScalarValue("Microsoft.Hosting.Lifetime")),
            ("Address", new ScalarValue("http://[::]:8080"))));

        Assert.Equal("Microsoft.Hosting.Lifetime", root.GetProperty("logger").GetString());
        JsonElement context = root.GetProperty("context");
        Assert.False(context.TryGetProperty("SourceContext", out _));
        Assert.Equal("http://[::]:8080", context.GetProperty("Address").GetString());
    }

    [Fact]
    public void StructuredContextValuesAreJson()
    {
        var structure = new StructureValue([new LogEventProperty("Id", new ScalarValue(7))], typeTag: "Thing");
        var sequence = new SequenceValue([new ScalarValue("a"), new ScalarValue("b")]);
        JsonElement root = FormatOne(Event(LogEventLevel.Debug, "{Thing} {Items}", null,
            ("Thing", structure), ("Items", sequence)));

        JsonElement context = root.GetProperty("context");
        Assert.Equal(7, context.GetProperty("Thing").GetProperty("Id").GetInt32());
        Assert.False(context.GetProperty("Thing").TryGetProperty("$type", out _));
        Assert.Equal(JsonValueKind.Array, context.GetProperty("Items").ValueKind);
    }

    [Fact]
    public void ExceptionBecomesErrorOnOneLine()
    {
        Exception caught;
        try
        {
            throw new InvalidOperationException("model file missing");
        }
        catch (Exception ex)
        {
            caught = ex;
        }

        string line = Format(Event(LogEventLevel.Error, "Predict failed for {Id}", caught,
            ("Id", new ScalarValue(42))));

        Assert.Equal(1, line.Count(c => c == '\n'));
        Assert.EndsWith("\n", line);
        Assert.DoesNotContain('\r', line);

        JsonElement error = Parse(line).GetProperty("error");
        Assert.Equal("System.InvalidOperationException", error.GetProperty("type").GetString());
        Assert.Equal("model file missing", error.GetProperty("message").GetString());
        string stack = error.GetProperty("stack").GetString()!;
        Assert.StartsWith("System.InvalidOperationException: model file missing", stack);
        Assert.Contains("\n", stack);
        Assert.Contains(nameof(ExceptionBecomesErrorOnOneLine), stack);
    }

    [Theory]
    [InlineData(LogEventLevel.Verbose, "trace")]
    [InlineData(LogEventLevel.Debug, "debug")]
    [InlineData(LogEventLevel.Information, "info")]
    [InlineData(LogEventLevel.Warning, "warn")]
    [InlineData(LogEventLevel.Error, "error")]
    [InlineData(LogEventLevel.Fatal, "fatal")]
    public void MapsLevels(LogEventLevel level, string expected)
    {
        Assert.Equal(expected, FormatOne(Event(level, "x", null)).GetProperty("level").GetString());
    }

    [Fact]
    public void CapsMessageErrorMessageAndStack()
    {
        var exception = new InvalidOperationException(new string('e', 9000));
        JsonElement root = FormatOne(Event(LogEventLevel.Error, new string('m', 5000), exception));

        Assert.Equal(4000, root.GetProperty("message").GetString()!.Length);
        Assert.Equal(2000, root.GetProperty("error").GetProperty("message").GetString()!.Length);
        Assert.Equal(8000, root.GetProperty("error").GetProperty("stack").GetString()!.Length);
    }

    [Fact]
    public void OversizedLineReplacesContext()
    {
        string line = Format(Event(LogEventLevel.Information, "big", null,
            ("Blob", new ScalarValue(new string('x', 20000))),
            ("SourceContext", new ScalarValue("Scorer"))));

        Assert.True(Encoding.UTF8.GetByteCount(line) <= 15000);
        JsonElement root = Parse(line);
        Assert.Equal("Scorer", root.GetProperty("logger").GetString());
        Assert.True(root.GetProperty("context").GetProperty("truncated").GetBoolean());
        Assert.Single(root.GetProperty("context").EnumerateObject());
    }

    [Fact]
    public void OnlyAllowedTopLevelKeys()
    {
        JsonElement root = FormatOne(Event(LogEventLevel.Error, "{A}", new Exception("boom"),
            ("A", new ScalarValue(1)), ("SourceContext", new ScalarValue("S"))));

        Assert.Equal(AllowedKeys, root.EnumerateObject().Select(p => p.Name).ToArray());
    }

    [Fact]
    public void NeverThrowsAndStillWritesOneJsonLine()
    {
        string line = Format(Event(LogEventLevel.Error, "broken", new ThrowingException()));

        Assert.Equal(1, line.Count(c => c == '\n'));
        JsonElement root = Parse(line);
        Assert.All(root.EnumerateObject(), p => Assert.Contains(p.Name, AllowedKeys));
        Assert.Equal("error", root.GetProperty("level").GetString());
    }

    [Fact]
    public void ConsoleFormatterIsTextUnlessLogFormatIsJson()
    {
        Assert.IsType<JsonLogFormatter>(SessionLog.ConsoleFormatter("json"));
        Assert.IsNotType<JsonLogFormatter>(SessionLog.ConsoleFormatter(null));
        Assert.IsNotType<JsonLogFormatter>(SessionLog.ConsoleFormatter("text"));
    }

    [Fact]
    public void CapturedConsoleLineIsLiteralTextInBothFormats()
    {
        const string captured = "He said \"hi\" {x} {{y}}";

        var text = new StringWriter();
        using (Logger logger = BuildLogger(text, logFormat: null))
        using (var writer = new SerilogTextWriter(logger))
        {
            writer.WriteLine(captured);
        }

        Assert.EndsWith("[INF] " + captured + Environment.NewLine, text.ToString());

        var json = new StringWriter();
        using (Logger logger = BuildLogger(json, logFormat: "json"))
        using (var writer = new SerilogTextWriter(logger))
        {
            writer.WriteLine(captured);
        }

        JsonElement root = Parse(json.ToString());
        Assert.Equal(captured, root.GetProperty("message").GetString());
        Assert.False(root.TryGetProperty("context", out _));
    }

    /// <summary>
    /// End to end through the same pieces SessionLog.Start wires up (console sink, formatter choice,
    /// console capture), against a StringWriter instead of the real console.
    /// </summary>
    [Fact]
    public void EndToEndJsonConsoleOutput()
    {
        var console = new StringWriter();
        using (Logger logger = BuildLogger(console, logFormat: "json"))
        {
            using (var writer = new SerilogTextWriter(logger))
            {
                writer.Write("Loaded 3 models\r\nScoring batch {1}\n");
            }

            logger.Information("Session log {Path}", "/app/logs/last-session.log");
            logger.ForContext("SourceContext", "Microsoft.Hosting.Lifetime")
                .Information("Now listening on: {Address}", "http://[::]:8080");
            try
            {
                throw new InvalidOperationException("model file missing");
            }
            catch (Exception ex)
            {
                logger.ForContext("SourceContext", "YnabCategoryAi.PredictServer")
                    .Error(ex, "Predict failed for {TransactionId}", "t_123");
            }
        }

        string[] lines = console.ToString().Split('\n', StringSplitOptions.RemoveEmptyEntries);
        foreach (string line in lines)
        {
            _output.WriteLine(line);
            JsonElement root = Parse(line);
            Assert.All(root.EnumerateObject(), p => Assert.Contains(p.Name, AllowedKeys));
        }

        Assert.Equal(5, lines.Length);
        Assert.Equal("Loaded 3 models", Parse(lines[0]).GetProperty("message").GetString());
        Assert.Equal("Scoring batch {1}", Parse(lines[1]).GetProperty("message").GetString());
        Assert.Equal("error", Parse(lines[4]).GetProperty("level").GetString());
    }

    private static Logger BuildLogger(TextWriter console, string? logFormat) =>
        new LoggerConfiguration()
            .MinimumLevel.Debug()
            .WriteTo.Sink(new SessionLog.TextWriterSink(console, SessionLog.ConsoleFormatter(logFormat)))
            .CreateLogger();

    private static LogEvent Event(
        LogEventLevel level, string template, Exception? exception, params (string Name, LogEventPropertyValue Value)[] properties) =>
        new(Timestamp, level, exception, new MessageTemplateParser().Parse(template),
            properties.Select(p => new LogEventProperty(p.Name, p.Value)));

    private static string Format(LogEvent logEvent)
    {
        var output = new StringWriter();
        new JsonLogFormatter().Format(logEvent, output);
        return output.ToString();
    }

    private static JsonElement FormatOne(LogEvent logEvent)
    {
        string line = Format(logEvent);
        Assert.Equal(1, line.Count(c => c == '\n'));
        return Parse(line);
    }

    private static JsonElement Parse(string line) => JsonDocument.Parse(line).RootElement;

    private sealed class ThrowingException : Exception
    {
        public override string Message => throw new InvalidOperationException("message getter failed");
    }
}
