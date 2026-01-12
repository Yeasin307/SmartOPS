let msalInstance = null;
let msalAccounts = [];

export function setMsal(instance, accounts) {
    msalInstance = instance;
    msalAccounts = accounts;
}

export function getMsal() {
    return { instance: msalInstance, accounts: msalAccounts };
}
