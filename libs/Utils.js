let data = {
    LoginText: 'Identifiez vous à un compte',
    RegisterText: 'Enregistrer votre pseudo actuel :',
    RegButton: 'S\'inscrire',
    IDTitle: 'Identification',
    IDText: 'Ce pseudonyme est réservé, vous devez vous identifer pour le conserver.',
    IDButton: 'Se connecter',
    ConfirmReqText: 'Saisissez le code de confirmation que vous avez reçu par email pour finaliser votre inscription.',
    ConfirmButton: 'Confirmez l\'inscription',
};

export function getString(key) {
    return data[key];
}

// Identifications sent to NickServ and not yet confirmed by a 900 (RPL_LOGGEDIN),
// keyed by network id. The password is only stored on the network once confirmed.
let pending = new Map();

// Sends IDENTIFY directly through the network's IRC client: unlike '/NS ...' via
// input.raw, the password is not echoed in a buffer and goes to the right network.
export function identify(network, account, password) {
    let params = [account, password].filter((p) => !!p).join(' ');
    pending.set(network.id, { nick: account || '', password });
    network.ircClient.say('NickServ', 'IDENTIFY ' + params);
}

// A successful REGISTER also logs the user in (900), which confirms the password.
export function register(network, password, email) {
    pending.set(network.id, { nick: '', password });
    network.ircClient.say('NickServ', 'REGISTER ' + password + ' ' + email);
}

export function takePending(network) {
    let p = pending.get(network.id);
    pending.delete(network.id);
    return p;
}

export function clearPending(network) {
    pending.delete(network.id);
}

// Writes into the dialog status line, if a dialog is currently shown
export function setValidate(html) {
    let el = document.getElementById('validate');
    if (el) {
        el.innerHTML = html;
    }
}
