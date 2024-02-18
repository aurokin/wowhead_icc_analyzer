import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { cwd } from "node:process";

const getData = async () => {
    // const dataPath = join(cwd(), "icc_25m");
    const dataPath = join(cwd(), "icc_10m");
    const files = await readdir(dataPath);
    const filePaths = files.map((path) => join(dataPath, path));

    const dataArr = [];
    for (const filePath of filePaths) {
        const data = await readFile(filePath, "utf8");
        const dataObj = JSON.parse(data);
        dataArr.push(dataObj);
    }

    const flatDataArr = [];
    dataArr.forEach((arr) => {
        if (Array.isArray(arr)) {
            arr.forEach((a) => {
                flatDataArr.push(a);
            });
        } else {
            flatDataArr.push(arr);
        }
    });

    return flatDataArr;
};

const writeCsv = async (csvArr) => {
    await writeFile("output.csv", csvArr.join("\n"));
};

const getItemName = (name) => {
    const itemNameRe = /([A-Z])\w+/g;
    const matches = name.match(itemNameRe);
    if (matches !== null && matches.length > 0) {
        const filteredMatches = matches.filter((m) => m !== "Heroic");
        return filteredMatches.join(" ");
    }

    return name;
};

const getItemId = (name) => {
    const itemIdRe = /(?<=item\=).*?(?=\/)/g;
    const matches = name.match(itemIdRe);
    if (matches !== null && matches.length > 0) {
        const itemId = Number.parseInt(matches[0]);
        return itemId;
    }

    return name;
};

const getUrl = (name) => {
    const urlRe = /(?<=href\=\").*?(?=\"\>)/g;
    const matches = name.match(urlRe);
    if (matches !== null && matches.length > 0) {
        return matches.join(" ");
    }

    return name;
};

const getSource = (source) => {
    const sourceRe = /(?<=\"\>).*?(?=\<\/a\>)/g;
    const matches = source.match(sourceRe);
    if (matches !== null && matches.length > 0) {
        const newSource = matches[0];
        return newSource ==
            '<a class="q1" href="https://www.wowhead.com/wotlk/zone=4812/icecrown-citadel">Icecrown Citadel'
            ? "Trash"
            : newSource;
    }

    return source;
};

const getType = (type) => {
    const typeArr = [
        "Cloth",
        "Leather",
        "Mail",
        "Plate",
        "Trinket",
        "Quest",
        "Amulet",
        "Wand",
        "Gun",
        "Dagger",
        "Scroll",
        "Food",
        "Recipe",
        "Pattern",
        "Junk",
        "Ring",
        "One-Handed Sword",
        "One-Handed Mace",
        "One-Handed Axe",
        "Potion",
        "Cloak",
        "Two-Handed Axe",
        "Two-Handed Sword",
        "Two-Handed Mace",
        "Shield",
        "Staff",
        "Bow",
        "Fist Weapon",
        "Off-hand",
        "Shirt",
        "Polearm",
        "Armor Token",
        "Inscription Technique",
        "Crossbow",
        "First Aid Book",
        "Mount",
        "Other",
        "Thrown",
    ];

    let iType = null;
    typeArr.forEach((itemType) => {
        if (type.includes(itemType)) {
            iType = itemType;
        }
    });

    if (iType == null) {
        console.log(type);
    }

    return iType != null ? iType : type;
};

const shouldFilter = (type) => {
    const typeArr = [
        "Quest",
        "Scroll",
        "Food",
        "Recipe",
        "Pattern",
        "Junk",
        "Potion",
        "Shirt",
        "Inscription Technique",
        "First Aid Book",
        "Mount",
        "Other",
    ];

    return !typeArr.includes(type);
};

const process = async () => {
    const data = await getData();

    // Filter Shit Out

    const dataMapped = data
        .map((row) => ({
            ...row,
            itemName: getItemName(row.name),
            itemId: getItemId(row.name),
            itemUrl: getUrl(row.name),
            itemSource: getSource(row.source),
            itemType: getType(row.type),
        }))
        .filter((row) => shouldFilter(row.itemType));
    // console.log(dataMapped);

    const csvMapped = dataMapped.map(
        (row) =>
            `${row.itemName},${row.itemId},${row.itemUrl},${row.iLvl},${row.slot},${row.itemSource},${row.itemType}`
    );

    await writeCsv(csvMapped);

    console.log("CSV Written");
};

process();

// TEST
const test = () => {
    console.log(
        getItemName(
            '<div><a class="q4 listview-cleartext" href="https://www.wowhead.com/wotlk/item=51315/sealed-chest">Sealed Chest</a></div>'
        )
    );
    console.log(
        getItemId(
            '<div><a class="q4 listview-cleartext" href="https://www.wowhead.com/wotlk/item=51315/sealed-chest">Sealed Chest</a></div>'
        )
    );
    console.log(
        getUrl(
            '<div><a class="q4 listview-cleartext" href="https://www.wowhead.com/wotlk/item=51315/sealed-chest">Sealed Chest</a></div>'
        )
    );
    console.log(
        getSource(
            '<a class="q1" href="https://www.wowhead.com/wotlk/npc=36626/festergut" style="white-space: nowrap;">Festergut</a><div class="small2"><a class="q1" href="https://www.wowhead.com/wotlk/zone=4812/icecrown-citadel">Icecrown Citadel</a></div>'
        )
    );
    console.log(
        getType(
            '<div></div><div class="clear"></div><a href="/wotlk/items=4.3">Mail Armor</a>'
        )
    );
};
