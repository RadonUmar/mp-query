export const CODE_EXAMPLES = {
  claude: {
    label: 'Claude (MCP)',
    lang: 'JSON',
    lines: [
      { tokens: [{ t: 'j-punct', v: '{' }] },
      { tokens: [{ t: '', v: '  ' }, { t: 'j-key', v: '"mcpServers"' }, { t: 'j-punct', v: ': {' }] },
      { tokens: [{ t: '', v: '    ' }, { t: 'j-key', v: '"axis"' }, { t: 'j-punct', v: ': {' }] },
      { tokens: [{ t: '', v: '      ' }, { t: 'j-key', v: '"command"' }, { t: 'j-punct', v: ': ' }, { t: 'j-str', v: '"uvx"' }, { t: 'j-punct', v: ',' }] },
      { tokens: [{ t: '', v: '      ' }, { t: 'j-key', v: '"args"' }, { t: 'j-punct', v: ': [' }, { t: 'j-str', v: '"axis-mcp"' }, { t: 'j-punct', v: ', ' }, { t: 'j-str', v: '"--lab"' }, { t: 'j-punct', v: ', ' }, { t: 'j-str', v: '"mit-mrsec"' }, { t: 'j-punct', v: '],' }] },
      { tokens: [{ t: '', v: '      ' }, { t: 'j-key', v: '"env"' }, { t: 'j-punct', v: ': {' }] },
      { tokens: [{ t: '', v: '        ' }, { t: 'j-key', v: '"AXIS_API_KEY"' }, { t: 'j-punct', v: ': ' }, { t: 'j-str', v: '"axs_live_sk_••••••••••••rT9x"' }, { t: 'j-punct', v: ',' }] },
      { tokens: [{ t: '', v: '        ' }, { t: 'j-key', v: '"AXIS_LAB_ID"' }, { t: 'j-punct', v: ': ' }, { t: 'j-str', v: '"mit-mrsec-2024"' }] },
      { tokens: [{ t: '', v: '      ' }, { t: 'j-punct', v: '}' }] },
      { tokens: [{ t: '', v: '    ' }, { t: 'j-punct', v: '}' }] },
      { tokens: [{ t: '', v: '  ' }, { t: 'j-punct', v: '}' }] },
      { tokens: [{ t: 'j-punct', v: '}' }] },
    ],
    raw: `{
  "mcpServers": {
    "axis": {
      "command": "uvx",
      "args": ["axis-mcp", "--lab", "mit-mrsec"],
      "env": {
        "AXIS_API_KEY": "axs_live_sk_••••••••••••rT9x",
        "AXIS_LAB_ID": "mit-mrsec-2024"
      }
    }
  }
}`
  },

  python: {
    label: 'Python',
    lang: 'Python',
    lines: [
      { tokens: [{ t: 'c-k', v: 'import' }, { t: '', v: ' axis' }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# Connect to lab instruments' }] },
      { tokens: [{ t: 'c-t', v: 'client' }, { t: '', v: ' = axis.' }, { t: 'c-fn', v: 'Client' }, { t: '', v: '(' }] },
      { tokens: [{ t: '', v: '    api_key=' }, { t: 'c-s', v: '"axs_live_sk_••••••••rT9x"' }, { t: '', v: ',' }] },
      { tokens: [{ t: '', v: '    lab_id=' }, { t: 'c-s', v: '"mit-mrsec-2024"' }] },
      { tokens: [{ t: '', v: ')' }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# Check instrument availability' }] },
      { tokens: [{ t: 'c-t', v: 'status' }, { t: '', v: ' = client.' }, { t: 'c-fn', v: 'instrument' }, { t: '', v: '(' }, { t: 'c-s', v: '"nmr-01"' }, { t: '', v: ').' }, { t: 'c-fn', v: 'status' }, { t: '', v: '()' }] },
      { tokens: [{ t: 'c-fn', v: 'print' }, { t: '', v: '(' }, { t: 'c-s', v: 'f"NMR: {status.state}, queue: {status.queue_depth}"' }, { t: '', v: ')' }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# Submit acquisition — async, returns immediately' }] },
      { tokens: [{ t: 'c-t', v: 'run' }, { t: '', v: ' = client.nmr.' }, { t: 'c-fn', v: 'acquire' }, { t: '', v: '(' }] },
      { tokens: [{ t: '', v: '    instrument_id=' }, { t: 'c-s', v: '"nmr-01"' }, { t: '', v: ',' }] },
      { tokens: [{ t: '', v: '    sample_id=' }, { t: 'c-s', v: '"LIB-2024-0848"' }, { t: '', v: ',' }] },
      { tokens: [{ t: '', v: '    experiment=' }, { t: 'c-s', v: '"1H"' }, { t: '', v: ', scans=' }, { t: 'c-n', v: '32' }, { t: '', v: ',' }] },
      { tokens: [{ t: '', v: ')' }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# Wait for completion and retrieve processed spectrum' }] },
      { tokens: [{ t: 'c-t', v: 'result' }, { t: '', v: '   = run.' }, { t: 'c-fn', v: 'wait' }, { t: '', v: '()' }] },
      { tokens: [{ t: 'c-t', v: 'spectrum' }, { t: '', v: ' = result.' }, { t: 'c-fn', v: 'get_spectrum' }, { t: '', v: '(format=' }, { t: 'c-s', v: '"json"' }, { t: '', v: ')' }] },
      { tokens: [{ t: 'c-fn', v: 'print' }, { t: '', v: '(' }, { t: 'c-s', v: 'f"{len(spectrum.peaks)} peaks detected"' }, { t: '', v: ')' }] },
    ],
    raw: `import axis

# Connect to lab instruments
client = axis.Client(
    api_key="axs_live_sk_••••••••rT9x",
    lab_id="mit-mrsec-2024"
)

# Check instrument availability
status = client.instrument("nmr-01").status()
print(f"NMR: {status.state}, queue: {status.queue_depth}")

# Submit acquisition — async, returns immediately
run = client.nmr.acquire(
    instrument_id="nmr-01",
    sample_id="LIB-2024-0848",
    experiment="1H", scans=32,
)

# Wait for completion and retrieve processed spectrum
result   = run.wait()
spectrum = result.get_spectrum(format="json")
print(f"{len(spectrum.peaks)} peaks detected")`
  },

  curl: {
    label: 'curl',
    lang: 'Shell',
    lines: [
      { tokens: [{ t: 'c-c', v: '# 1. Check instrument status' }] },
      { tokens: [{ t: 'c-k', v: 'curl' }, { t: '', v: ' -X GET https://api.axis.science/v1/instruments/nmr-01/status \\' }] },
      { tokens: [{ t: '', v: '  -H ' }, { t: 'c-s', v: '"Authorization: Bearer $AXIS_API_KEY"' }, { t: '', v: ' \\' }] },
      { tokens: [{ t: '', v: '  -H ' }, { t: 'c-s', v: '"X-Lab-ID: mit-mrsec-2024"' }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# 2. Submit acquisition run' }] },
      { tokens: [{ t: 'c-k', v: 'curl' }, { t: '', v: ' -X POST https://api.axis.science/v1/tools/nmr.acquire \\' }] },
      { tokens: [{ t: '', v: '  -H ' }, { t: 'c-s', v: '"Authorization: Bearer $AXIS_API_KEY"' }, { t: '', v: ' \\' }] },
      { tokens: [{ t: '', v: '  -H ' }, { t: 'c-s', v: '"Content-Type: application/json"' }, { t: '', v: ' \\' }] },
      { tokens: [{ t: '', v: '  -d ' }, { t: 'c-s', v: "'{" }] },
      { tokens: [{ t: 'c-s', v: '    "instrument_id": "nmr-01",' }] },
      { tokens: [{ t: 'c-s', v: '    "sample_id":     "LIB-2024-0848",' }] },
      { tokens: [{ t: 'c-s', v: '    "experiment":    "1H",' }] },
      { tokens: [{ t: 'c-s', v: "    \"scans\":        32" }] },
      { tokens: [{ t: 'c-s', v: "  }'" }] },
      { tokens: [] },
      { tokens: [{ t: 'c-c', v: '# 3. Retrieve processed spectrum (after run completes)' }] },
      { tokens: [{ t: 'c-k', v: 'curl' }, { t: '', v: ' "https://api.axis.science/v1/runs/run_xK9mP2n4/spectrum?format=json" \\' }] },
      { tokens: [{ t: '', v: '  -H ' }, { t: 'c-s', v: '"Authorization: Bearer $AXIS_API_KEY"' }] },
    ],
    raw: `# 1. Check instrument status
curl -X GET https://api.axis.science/v1/instruments/nmr-01/status \\
  -H "Authorization: Bearer $AXIS_API_KEY" \\
  -H "X-Lab-ID: mit-mrsec-2024"

# 2. Submit acquisition run
curl -X POST https://api.axis.science/v1/tools/nmr.acquire \\
  -H "Authorization: Bearer $AXIS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "instrument_id": "nmr-01",
    "sample_id":     "LIB-2024-0848",
    "experiment":    "1H",
    "scans":        32
  }'

# 3. Retrieve processed spectrum (after run completes)
curl "https://api.axis.science/v1/runs/run_xK9mP2n4/spectrum?format=json" \\
  -H "Authorization: Bearer $AXIS_API_KEY"`
  },
}
