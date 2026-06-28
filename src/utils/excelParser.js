function parseListString(val) {
  if (!val) return [];
  let str = String(val);
  str = str.replace(/[\[\]"']/g, '');
  if (!str.trim()) return [];
  return str.split(',').map((s) => s.trim()).filter(Boolean);
}

function mapRoleGroup(rawPos) {
  const pos = String(rawPos || 'CM').toUpperCase();
  if (pos.includes('GK')) return 'GK';
  if (pos.includes('CB') || pos.includes('LB') || pos.includes('RB') || pos.includes('LWB') || pos.includes('RWB') || pos.includes('DF')) return 'DF';
  if (pos.includes('ST') || pos.includes('CF') || pos.includes('LW') || pos.includes('RW')) return 'ST';
  return 'CM';
}

export function cleanAndNormalizeData(rows, minRatings) {
  const output = [];

  rows.forEach((row) => {
    const normalizedRow = {};
    Object.keys(row).forEach((k) => {
      const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
      normalizedRow[cleanKey] = row[k];
    });

    const name = row.Name || row['Player Name'] || normalizedRow.name || normalizedRow.playername || 'Unknown';
    const rating = parseInt(row.Rating || row.OVR || normalizedRow.rating || normalizedRow.ovr || 0, 10);
    const rawPos = (row.Position || normalizedRow.position || 'CM').toUpperCase();
    const playstyleRaw = row['play style'] || row.Playstyles || row['Playstyles+'] || normalizedRow.playstyle || normalizedRow.playstyles || '';
    const altPosRaw = row['Alternative positions'] || row['Alt Positions'] || normalizedRow.alternativepositions || normalizedRow.altpositions || '';
    const roleGroup = mapRoleGroup(rawPos);

    if (rating >= (minRatings[roleGroup] || 81)) {
      output.push({
        Name: name,
        Rating: rating,
        Position: rawPos,
        RoleGroup: roleGroup,
        AltPositions: parseListString(altPosRaw),
        Playstyles: parseListString(playstyleRaw),
        Pac: parseInt(row.PAC || row.Pace || 75, 10),
        Sho: parseInt(row.SHO || row.Shooting || 75, 10),
        Pas: parseInt(row.PAS || row.Passing || 75, 10),
        Dri: parseInt(row.DRI || row.Dribbling || 75, 10),
        Def: parseInt(row.DEF || row.Defending || 75, 10),
        Phy: parseInt(row.PHY || row.Physicality || 75, 10),
        status: null,
      });
    }
  });

  return output;
}

export async function parseExcelFile(file, minRatings) {
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const data = new Uint8Array(buffer);
  const workbook = XLSX.read(data, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet);
  return cleanAndNormalizeData(json, minRatings);
}

export function exportDraftData(state) {
  if (!state) return '';

  let output = '=== FC 26 DRAFT LEAGUE AUCTION ROSTERS ===\n\n';
  Object.keys(state.managers).forEach((id) => {
    const m = state.managers[id];
    output += `MANAGER/TEAM: ${m.name}\n`;
    output += `REMAINING PURSE: ${m.budget} Coins\n`;
    output += `SQUAD SIZES: ${m.squad.length} Players\n`;
    output += 'ROSTER SIGNINGS:\n';
    m.squad.forEach((p, idx) => {
      output += `  ${idx + 1}. [OVR ${p.Rating}] ${p.Name} (${p.Position}) - Purchased for ${p.finalPrice} Coins\n`;
    });
    output += '--------------------------------------------------\n\n';
  });

  return output;
}
