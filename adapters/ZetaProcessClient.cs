// Example .NET 6+ process transport; not compiled in the release environment.
// Local trusted host only. Unity/Unreal/Godot integration and platform packaging are separate.
using System;
using System.Diagnostics;
using System.Text.Json;
using System.Threading.Tasks;
using System.Threading;
public sealed class ZetaProcessClient : IAsyncDisposable
{
    private readonly Process process;
    private readonly SemaphoreSlim gate = new(1,1);
    private readonly string prefix = Guid.NewGuid().ToString("N");
    private long seq;
    public ZetaProcessClient(string node, string absoluteStdioPath)
    {
        var info = new ProcessStartInfo(node) { UseShellExecute=false, RedirectStandardInput=true, RedirectStandardOutput=true, CreateNoWindow=true };
        info.ArgumentList.Add(absoluteStdioPath);
        process = Process.Start(info) ?? throw new InvalidOperationException("ZETA process did not start");
    }
    public async Task<JsonElement> Call(string command, object? args = null)
    {
        await gate.WaitAsync();
        try {
            var id = $"{prefix}:{++seq}";
            await process.StandardInput.WriteLineAsync(JsonSerializer.Serialize(new { id, apiVersion=1, command, args=args??new {} }));
            await process.StandardInput.FlushAsync();
            var line = await process.StandardOutput.ReadLineAsync() ?? throw new InvalidOperationException("ZETA process ended");
            using var response = JsonDocument.Parse(line);
            var r = response.RootElement;
            if(r.GetProperty("id").GetString()!=id || r.GetProperty("apiVersion").GetInt32()!=1) throw new InvalidOperationException("Protocol mismatch");
            if(!r.GetProperty("ok").GetBoolean()) throw new InvalidOperationException(r.GetProperty("error").GetString());
            return r.GetProperty("value").Clone();
        } finally { gate.Release(); }
    }
    public async ValueTask DisposeAsync() {
        process.StandardInput.Close();
        await process.WaitForExitAsync();
        process.Dispose(); gate.Dispose();
    }
}
