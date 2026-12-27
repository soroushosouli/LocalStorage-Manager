export const Storage = {
    async run(func, args = []) {
        const [tab] = await browser.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab?.id || !/^https?:\/\//i.test(tab.url || "")) {
            throw new Error("This page does not support localStorage.");
        }

        try {
            const [result] = await browser.scripting.executeScript({
                target: { tabId: tab.id },
                world: "MAIN",
                func,
                args
            });

            if (!result) throw new Error("No result returned.");

            if (result.error) {
                throw new Error(
                    result.error.message || String(result.error)
                );
            }

            return result.result;
        } catch (error) {
            throw new Error(error.message || "Storage operation failed.");
        }
    },

    get() {
        return Storage.run(() => {
            return Array.from(
                { length: localStorage.length },
                (_, i) => localStorage.key(i)
            )
                .filter(key => key !== null)
                .map(key => ({
                    key,
                    value: localStorage.getItem(key) ?? ""
                }));
        });
    },

    add(key, value) {
        return Storage.run((key, value) => {
            if (localStorage.getItem(key) !== null) return false;

            localStorage.setItem(key, value);
            return true;
        }, [key, value]);
    },

    edit(key, value) {
        return Storage.run((key, value) => {
            if (localStorage.getItem(key) === null) return false;

            localStorage.setItem(key, value);
            return true;
        }, [key, value]);
    },

    delete(key) {
        return Storage.run(key => {
            if (localStorage.getItem(key) === null) return false;

            localStorage.removeItem(key);
            return true;
        }, [key]);
    },

    clear() {
        return Storage.run(() => {
            const deleted = localStorage.length;
            localStorage.clear();

            return {
                deleted,
                remaining: localStorage.length
            };
        });
    }
};