"""Local JSONL host example; no external dependencies. Python 3.9+."""
import json, subprocess, pathlib, uuid
class ZetaClient:
    def __init__(self, node='node'):
        entry = pathlib.Path(__file__).resolve().parents[1] / 'examples' / 'stdio.js'
        self.process = subprocess.Popen([node, str(entry)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding='utf-8')
        self.prefix = uuid.uuid4().hex
        self.seq = 0
    def call(self, command, **args):
        self.seq += 1
        id = f'{self.prefix}:{self.seq}'
        self.process.stdin.write(json.dumps(dict(id=id, apiVersion=1, command=command, args=args), allow_nan=False)+'\n')
        self.process.stdin.flush()
        line = self.process.stdout.readline()
        if not line: raise RuntimeError('ZETA process ended')
        response = json.loads(line)
        if response.get('id') != id or response.get('apiVersion') != 1: raise RuntimeError('Protocol mismatch')
        if not response['ok']: raise RuntimeError(response['error'])
        return response['value']
    def close(self):
        self.process.stdin.close()
        self.process.wait(timeout=10)
        self.process.stdout.close()
    def __enter__(self): return self
    def __exit__(self, *_): self.close()
if __name__ == '__main__':
    with ZetaClient() as z:
        z.call('init', worldId='python-demo', config={'seed':27,'initialPopulation':12,'maxPopulation':30})
        z.call('enableEvolution', policy='psi-gap-zeta')
        aid = z.call('observe')['agents'][0]['id']
        z.call('emitInfluence', eventId='psi-1', origin='player', agentId=aid, channel='psi', intensity=.7, duration=12)
        assert z.call('step', n=8)['tick'] == 8
        save = z.call('exportSave')
        z.call('replaySave', save=save)
        assert z.call('checkpoint') == save['checkpoint']
        print('Python JSONL integration: OK')
