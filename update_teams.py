import sys
import json
import re

sys.path.insert(0, './backend')
from app.core.data_store import TEAMS_DATA

items = []
for name, data in TEAMS_DATA.items():
    items.append(f'  {{ name: "{name}", flag: "{data["flag"]}", confederation: "{data["confederation"]}", elo: {data["elo"]}, fifa_rank: {data["fifa_rank"]}, color: "{data["color"]}", players: {json.dumps(data["players"])}, coach: "{data["coach"]}" }}')

teams_str = 'const TEAMS = [\n' + ',\n'.join(items) + ',\n];'

with open('./frontend/lib/api.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_content = re.sub(r'const TEAMS = \[\s*\{.*?\}\s*(?:,\s*\{.*?\}\s*)*\];', teams_str, content, flags=re.DOTALL)

with open('./frontend/lib/api.ts', 'w', encoding='utf-8') as f:
    f.write(new_content)

print("TEAMS successfully updated in api.ts")
