import { Storage } from "./storage.js";
import { Modal } from "./modal.js";

const $ = id => document.getElementById(id);

const list = $("storage-list");
const search = $("search");
const status = $("status");
const clearButton = $("clear-all");

let items = [];

function showStatus(message) {
    status.textContent = message;
}

function draw() {
    const query = search.value.toLowerCase();

    const filtered = items.filter(item =>
        item.key.toLowerCase().includes(query) ||
        item.value.toLowerCase().includes(query)
    );

    list.replaceChildren();
    clearButton.disabled = items.length === 0;

    if (!items.length) {
        const empty = document.createElement("p");
        empty.textContent = "No localStorage items.";
        list.append(empty);
        return;
    }

    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.textContent = "No matching items.";
        list.append(empty);
        return;
    }

    for (const item of filtered) {
        const row = document.createElement("div");
        row.className = "storage-item";

        const key = document.createElement("span");
        key.className = "key";
        key.textContent = item.key;
        key.title = item.key;

        const value = document.createElement("span");
        value.textContent = item.value;
        value.title = item.value;

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editItem(item);

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.title = "Delete";
        remove.setAttribute("aria-label", `Delete ${item.key}`);
        remove.onclick = () => deleteItem(item);

        row.append(key, value, edit, remove);
        list.append(row);
    }
}

async function render(message) {
    try {
        items = await Storage.get();
        draw();

        showStatus(
            message ?? `${items.length} item${items.length === 1 ? "" : "s"}`
        );
    } catch (error) {
    items = [];
    draw();
    showStatus(`Error: ${error.message}`);
}
}

function addItem() {
    Modal.open({
        title: "Add item",
        description: "Enter a key and value.",
        confirmText: "Add",
        fields: [
            {
                id: "new-key",
                placeholder: "Key"
            },
            {
                id: "new-value",
                placeholder: "Value",
                multiline: true
            }
        ],
        onConfirm: async (key, value) => {
            key = key.trim();

            if (!key) throw new Error("Key is required.");

            const added = await Storage.add(key, value);

            if (!added) throw new Error("That key already exists.");

            await render("Item added.");
        }
    });
}

function editItem(item) {
    Modal.open({
        title: "Edit item",
        description: `Editing: ${item.key}`,
        confirmText: "Save",
        fields: [
            {
                id: "edit-value",
                placeholder: "Value",
                value: item.value,
                multiline: true
            }
        ],
        onConfirm: async value => {
            const edited = await Storage.edit(item.key, value);

            if (!edited) throw new Error("Item no longer exists.");

            await render("Item updated.");
        }
    });
}

function deleteItem(item) {
    Modal.open({
        title: "Delete item",
        description: `Delete "${item.key}"? This cannot be undone.`,
        confirmText: "Delete",
        onConfirm: async () => {
            const deleted = await Storage.delete(item.key);

            if (!deleted) throw new Error("Item no longer exists.");

            await render("Item deleted.");
        }
    });
}

function deleteAll() {
    if (!items.length) return;

    Modal.open({
        title: "Delete all items",
        description: `Delete all ${items.length} localStorage entries for this website?`,
        confirmText: "Delete All",
        onConfirm: async () => {
            const result = await Storage.clear();

            if (result.remaining !== 0) {
                throw new Error("Some items could not be deleted.");
            }

            await render(`${result.deleted} items deleted.`);
        }
    });
}

$("add-item").onclick = addItem;
clearButton.onclick = deleteAll;
$("refresh").onclick = () => render();

search.addEventListener("input", () => {
    draw();

    const query = search.value.trim();
    if (query) {
        const count = items.filter(item =>
            item.key.toLowerCase().includes(query.toLowerCase()) ||
            item.value.toLowerCase().includes(query.toLowerCase())
        ).length;

        showStatus(`${count} matching item${count === 1 ? "" : "s"}`);
    } else {
        showStatus(`${items.length} item${items.length === 1 ? "" : "s"}`);
    }
});

render();