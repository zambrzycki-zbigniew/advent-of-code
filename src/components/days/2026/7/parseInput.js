export function parseInput(input) {    
    const rows = input.split(`\n`)
    const debug = rows.length < 20
    const locations = {}
    for(let row of rows) {
        if(row.includes("is at")) {
            let [name, coords] = row.split(' is at ')
            locations[name] = {type: "at", args: coords.split(',').map(Number)}
        } else if(row.includes("from")) {            
            const [name, rest] = row.split(' is ')
            const [delta, reference] = rest.split(' from ')
            locations[name] = {type: "from", args: [delta.split(',').map(v => v.startsWith('+') ? Number(v.slice(1)) : -Number(v.slice(1))), reference]}
        } else {
            const [name, references] = row.split(' is between ')
            locations[name] = {type: "between", args: references.split(' and ')}
        }
    }
    const locationsExpanded = {}
    for(let row of rows) {
        if(row.includes("is at")) {
            let [name, coords] = row.split(' is at ')
            if(!locationsExpanded[name]) locationsExpanded[name] = []
            locationsExpanded[name].push({type: "at", args: coords.split(',').map(Number)})
        } else if(row.includes("from")) {            
            const [name, rest] = row.split(' is ')
            const [delta, reference] = rest.split(' from ')
            if(!locationsExpanded[name]) locationsExpanded[name] = []
            locationsExpanded[name].push({type: "from", args: [delta.split(',').map(v => v.startsWith('+') ? Number(v.slice(1)) : -Number(v.slice(1))), reference]})
        } else {
            const [name, references] = row.split(' is between ')
            if(!locationsExpanded[name]) locationsExpanded[name] = []
            locationsExpanded[name].push({type: "between", args: references.split(' and ')})
        }
    }
    return [locations, locationsExpanded];
}
