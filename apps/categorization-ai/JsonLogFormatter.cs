using System.Globalization;
using System.Text;
using Serilog.Events;
using Serilog.Formatting;
using Serilog.Formatting.Display;
using Serilog.Formatting.Json;

namespace YnabCategoryAi;

/// <summary>
/// Writes each event as one JSON object per line in the shared log shape (docs/logging.md):
/// <c>time</c>, <c>level</c>, <c>message</c>, optional <c>logger</c>, <c>context</c> and <c>error</c>.
/// </summary>
public sealed class JsonLogFormatter : ITextFormatter
{
    private const int MaxMessage = 4000;
    private const int MaxErrorMessage = 2000;
    private const int MaxStack = 8000;
    private const int MaxLineBytes = 15000;
    private const string SourceContext = "SourceContext";

    // Same rendering as the text template's {Message:lj}: strings unquoted, structures as JSON.
    private static readonly MessageTemplateTextFormatter MessageFormatter = new("{Message:lj}", CultureInfo.InvariantCulture);
    private static readonly JsonValueFormatter ValueFormatter = new(typeTagName: null);

    public void Format(LogEvent logEvent, TextWriter output)
    {
        try
        {
            string line = BuildLine(logEvent, includeContext: true);
            if (Encoding.UTF8.GetByteCount(line) > MaxLineBytes)
            {
                line = BuildLine(logEvent, includeContext: false);
            }

            output.Write(line + "\n");
        }
        catch (Exception ex)
        {
            try
            {
                var fallback = new StringWriter();
                fallback.Write("{\"time\":");
                JsonValueFormatter.WriteQuotedJsonString(FormatTime(logEvent.Timestamp), fallback);
                fallback.Write(",\"level\":\"error\",\"message\":");
                JsonValueFormatter.WriteQuotedJsonString(
                    Cap("Log event could not be formatted: " + ex.GetType().FullName, MaxMessage), fallback);
                fallback.Write("}\n");
                output.Write(fallback.ToString());
            }
            catch
            {
                // Logging must never take the process down.
            }
        }
    }

    private static string BuildLine(LogEvent logEvent, bool includeContext)
    {
        var buffer = new StringWriter(CultureInfo.InvariantCulture);
        buffer.Write("{\"time\":");
        JsonValueFormatter.WriteQuotedJsonString(FormatTime(logEvent.Timestamp), buffer);
        buffer.Write(",\"level\":\"");
        buffer.Write(MapLevel(logEvent.Level));
        buffer.Write("\",\"message\":");
        JsonValueFormatter.WriteQuotedJsonString(Cap(RenderMessage(logEvent), MaxMessage), buffer);

        if (logEvent.Properties.TryGetValue(SourceContext, out LogEventPropertyValue? source)
            && source is ScalarValue { Value: string logger })
        {
            buffer.Write(",\"logger\":");
            JsonValueFormatter.WriteQuotedJsonString(logger, buffer);
        }

        if (!includeContext)
        {
            buffer.Write(",\"context\":{\"truncated\":true}");
        }
        else
        {
            bool first = true;
            foreach ((string name, LogEventPropertyValue value) in logEvent.Properties)
            {
                if (name == SourceContext)
                {
                    continue;
                }

                buffer.Write(first ? ",\"context\":{" : ",");
                first = false;
                JsonValueFormatter.WriteQuotedJsonString(name, buffer);
                buffer.Write(':');
                ValueFormatter.Format(value, buffer);
            }

            if (!first)
            {
                buffer.Write('}');
            }
        }

        if (logEvent.Exception is { } exception)
        {
            buffer.Write(",\"error\":{\"type\":");
            JsonValueFormatter.WriteQuotedJsonString(exception.GetType().FullName ?? exception.GetType().Name, buffer);
            buffer.Write(",\"message\":");
            JsonValueFormatter.WriteQuotedJsonString(Cap(exception.Message, MaxErrorMessage), buffer);
            buffer.Write(",\"stack\":");
            JsonValueFormatter.WriteQuotedJsonString(Cap(exception.ToString(), MaxStack), buffer);
            buffer.Write('}');
        }

        buffer.Write('}');
        return buffer.ToString();
    }

    private static string RenderMessage(LogEvent logEvent)
    {
        var message = new StringWriter(CultureInfo.InvariantCulture);
        MessageFormatter.Format(logEvent, message);
        return message.ToString();
    }

    private static string FormatTime(DateTimeOffset timestamp) =>
        timestamp.UtcDateTime.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture);

    private static string MapLevel(LogEventLevel level) => level switch
    {
        LogEventLevel.Verbose => "trace",
        LogEventLevel.Debug => "debug",
        LogEventLevel.Information => "info",
        LogEventLevel.Warning => "warn",
        LogEventLevel.Error => "error",
        _ => "fatal",
    };

    private static string Cap(string value, int max)
    {
        if (value.Length <= max)
        {
            return value;
        }

        // Don't split a surrogate pair.
        int length = char.IsHighSurrogate(value[max - 1]) ? max - 1 : max;
        return value[..length];
    }
}
