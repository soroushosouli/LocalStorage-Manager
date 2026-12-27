const $ = id => document.getElementById(id);

const overlay = $("modal-overlay");
const confirmButton = $("confirm-modal");

let busy = false;

export const Modal = {
    open({
        title,
        description = "",
        fields = [],
        confirmText = "Confirm",
        onConfirm
    }) {
        $("modal-title").textContent = title;
        $("modal-description").textContent = description;
        $("modal-error").textContent = "";
        confirmButton.textContent = confirmText;
        confirmButton.disabled = false;

        const container = $("modal-fields");
        container.replaceChildren();

        for (const field of fields) {
            const input = document.createElement(
                field.multiline ? "textarea" : "input"
            );

            input.id = field.id;
            input.placeholder = field.placeholder || "";
            input.setAttribute(
                "aria-label",
                field.placeholder || field.id
            );
            input.value = field.value ?? "";
            input.disabled = Boolean(field.disabled);

            container.append(input);
        }

        busy = false;
        overlay.hidden = false;

        const firstInput = container.querySelector("input, textarea");
        (firstInput || confirmButton).focus();

        confirmButton.onclick = async () => {
            if (busy) return;

            busy = true;
            confirmButton.disabled = true;
            $("modal-error").textContent = "";

            const values = fields.map(field => $(field.id).value);

            try {
                await onConfirm(...values);
                busy = false;
                Modal.close();
            } catch (error) {
                $("modal-error").textContent = error.message;
            } finally {
                busy = false;
                confirmButton.disabled = false;
            }
        };
    },

    close() {
        if (busy) return;

        overlay.hidden = true;
        $("modal-error").textContent = "";
        $("modal-fields").replaceChildren();
    }
};

$("cancel-modal").onclick = () => Modal.close();

overlay.addEventListener("click", event => {
    if (event.target === overlay) Modal.close();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) {
        Modal.close();
    }
});