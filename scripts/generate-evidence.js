const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const evidenceRoot = path.join(root, 'public', 'files', 'evidence');
const outDir = path.join(root, 'src', 'data');
const outFile = path.join(outDir, 'evidence.generated.json');
const typeMap = { pdf:'pdf', jpg:'image', jpeg:'image', png:'image', webp:'image', gif:'image', xlsx:'excel', xls:'excel', docx:'word', doc:'word' };
let items = [];
function titleFromName(name){return name.replace(/\.[^.]+$/, '').replace(/^\d+[-_\s]*/, '').replace(/[-_]+/g, ' ').trim() || name;}
function walk(dir){
  if(!fs.existsSync(dir)) return;
  for(const entry of fs.readdirSync(dir, {withFileTypes:true})){
    const full = path.join(dir, entry.name);
    if(entry.isDirectory()) walk(full);
    else {
      const rel = path.relative(evidenceRoot, full).replace(/\\/g,'/');
      const parts = rel.split('/');
      if(parts.length < 4) continue;
      const [year, fieldId, indicatorId, ...fileParts] = parts;
      const fileName = fileParts.join('/');
      const ext = path.extname(entry.name).slice(1).toLowerCase();
      if(!typeMap[ext]) continue;
      items.push({
        id: `${year}-${fieldId}-${indicatorId}-${items.length+1}`,
        year, fieldId, indicatorId,
        title: titleFromName(entry.name),
        fileName: entry.name,
        fileType: typeMap[ext],
        url: `/files/evidence/${rel}`
      });
    }
  }
}
walk(evidenceRoot);
items.sort((a,b)=> a.url.localeCompare(b.url, 'ar'));
fs.mkdirSync(outDir, {recursive:true});
fs.writeFileSync(outFile, JSON.stringify(items, null, 2), 'utf8');
console.log(`Generated ${items.length} evidence files`);
