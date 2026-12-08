let data = {
    LoginText: 'Identifiez-vous à un compte',
    RegisterText: 'Enregistrer votre pseudo actuel :',
    RegButton: 'S\'inscrire',
    RegBusy: 'Inscription…',
    IDTitle: 'Identification',
    IDText: 'Ce pseudonyme est réservé, vous devez vous identifier pour le conserver.',
    IDButton: 'Se connecter',
    IDBusy: 'Connexion…',
    ConfirmReqText: 'Saisissez le code de confirmation que vous avez reçu par email pour finaliser votre inscription.',
    ConfirmButton: 'Confirmez l\'inscription',
    AccountLabel: 'Identifiant de votre compte NickServ',
    EmailLabel: 'Adresse e-mail',
    PasswordLabel: 'Mot de passe',
    CloseText: 'Fermer',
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

// Status line of the open dialog: text and tone (danger, warning, success, info),
// and whether a request is waiting for NickServ
let status = null;
let busyTimer = null;

// Gives the button back if NickServ never answers
const BUSY_TIMEOUT = 20000;

export function getStatus() {
    if (!status) {
        status = kiwi.Vue.observable({ text: '', tone: '', busy: false });
    }
    return status;
}

export function setBusy(busy) {
    clearTimeout(busyTimer);
    getStatus().busy = busy;
    if (busy) {
        busyTimer = setTimeout(() => setBusy(false), BUSY_TIMEOUT);
    }
}

export function clearStatus() {
    let s = getStatus();
    s.text = '';
    s.tone = '';
    setBusy(false);
}

// Dialogs built on nsshell read the status as text; the confirm dialog still
// shows it in its #validate heading.
export function setValidate(html, tone = 'danger') {
    let s = getStatus();
    s.text = html.replace(/<br\s*\/?>/gi, ' ');
    s.tone = tone;
    setBusy(false);

    let el = document.getElementById('validate');
    if (el) {
        el.innerHTML = html;
    }
}
