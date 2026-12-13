import confirmdialog from '../components/confirmdialog.vue';
import nsdialog from '../components/nsdialog.vue';
import nslogindialog from '../components/nslogindialog.vue';
import nsregisterdialog from '../components/nsregisterdialog.vue';
import * as Utils from '../libs/Utils.js';

import '../style.css';

kiwi.plugin('nickserv', (kiwi) => {
    // Plugin Config #########################################################################
    let lang = 'fr';

    // Wrong password text
    let WPText = 'Wrong password!';
    // Bad password text on register
    let BPText = 'Warning, try again with a more secure password.<br> Passwords must be at least 5 characters long, they must not be easily understood (eg your name or nick)<br> and they cannot contain space characters and tab.';

    // ANOPE NICKSERV
    // NickServ Identify Regex   include/language.h:92
    let IDString = '^This nickname is registered and protected. If this is yours';
    // Wrong password Regex include/language.h:71
    let WPString = '^Password incorrect';
    // Services enforce nick Regex  modules/pseudoclients/nickserv.cpp:254
    let ENString = '^Your nickname will be changed to';
    // Account confirmation request Regex  modules/commands/ns_register.cpp:260
    // modules/commands/ns_register.cpp:391
    let ConfirmReqString = '^Your email has not been confirmed. To confirm it, follow the instructions contained in the email you received when you registered';
    // Invalid Confirmation code Regex modules/commands/ns_register.cpp:83
    // modules/commands/ns_register.cpp:86
    let InvalidConfirmString = '^Invalid activation code';
    // Invalid Confirmation code text include/language.h:99
    let InvalidConfirmText = 'Invalid activation code. Enter the confirmation code received by email to complete the account registration.';
    // A valid confirmation code has been entered modules/commands/ns_register.cpp:67
    let ValidConfirmString = '^Your email address for (. *) Has been confirmed.';
    // Bad Password Notify include/language.h:73
    let BadPwdString = '^Warning, try again with a more secure password.';
    // Bad Email Notify include/language.h:86
    let BadEmailString = 'it is not a valid email address.';
    // Register delay modules/commands/ns_register.cpp:153
    let RegDelayString = '^You must have used this nick for at least 30 seconds before you can register it.';
    // Login success Valid Password Regex modules/commands/ns_identify.cpp:38
    let ValidPwdString = '^Password accepted - you are now recognized.';
    // Already identified modules/commands/ns_identify.cpp:87 modules/commands/os_login.cpp:34
    let AlreadyIdString = '^You are already identified.';
    // End Plugin Config  ####################################################################

    if (lang === 'fr') {
        // Wrong password text
        WPText = 'Mot de passe incorrect, veuillez le saisir à nouveau !';
        // Bad password text on register
        BPText = 'Attention, merci d\'essayer un mot de passe plus sécurisé.<br> Le mot de passe doit comporter au moins 5 caractères, ne doit pas pouvoir être compris facilement (par exemple votre prénom ou votre pseudo)<br> et ne doit pas contenir d\'espace ou de tabulation.';

        // ANOPE NICKSERV
        // NickServ Identify Regex   include/language.h:92
        IDString = '^Le pseudo est enregistré et protégé. Si c\'est votre pseudo';
        // Wrong password Regex include/language.h:71
        WPString = '^Mot de passe incorrect';
        // Services enforce nick Regex  modules/pseudoclients/nickserv.cpp:254
        ENString = '^Votre pseudo est maintenant changé en';
        // Account confirmation request Regex  modules/commands/ns_register.cpp:260
        // modules/commands/ns_register.cpp:391
        ConfirmReqString = '^Votre adresse email n\'est pas confirmée. Pour la confirmer, suivez les instructions qui vous ont été envoyées lors de votre enregistrement';
        // Invalid Confirmation code Regex modules/commands/ns_register.cpp:83
        // modules/commands/ns_register.cpp:86
        InvalidConfirmString = '^Mot code invalide';
        // Invalid Confirmation code text include/language.h:99
        InvalidConfirmText = 'Un mot-code invalide a été entré, merci de re-vérifier votre email et de réessayer';
        // A valid confirmation code has been entered modules/commands/ns_register.cpp:67
        ValidConfirmString = '^Votre adresse email pour (. *) a été confirmée';
        // Bad Password Notify include/language.h:73
        BadPwdString = '^Warning, try again with a more secure password.';
        // Bad Email Notify include/language.h:86
        BadEmailString = 'it is not a valid email address.';
        // Register delay modules/commands/ns_register.cpp:153
        RegDelayString = '^Vous devez rester connecté plus de \\d+ secondes avant d\'enregistrer votre pseudo';
        // Login success Valid Password Regex modules/commands/ns_identify.cpp:38
        ValidPwdString = '^Mot de passe accepté - vous êtes maintenant identifié.';
        // Already identified modules/commands/ns_identify.cpp:87 modules/commands/os_login.cpp:34
        AlreadyIdString = '^Vous êtes déjà identifié.';
        // End Plugin Config  ####################################################################
    }

    let IDRe = new RegExp(IDString, '');
    let WPRe = new RegExp(WPString, '');
    let ENRe = new RegExp(ENString, '');
    let ConfirmReqRe = new RegExp(ConfirmReqString, '');
    let InvalidConfirmRe = new RegExp(InvalidConfirmString, '');
    let ValidConfirmRe = new RegExp(ValidConfirmString, '');
    let BadPwdRe = new RegExp(BadPwdString, '');
    let BadEmailRe = new RegExp(BadEmailString, '');
    let RegDelayRe = new RegExp(RegDelayString, '');
    let ValidPwdRe = new RegExp(ValidPwdString, '');
    let AlreadyIdRe = new RegExp(AlreadyIdString, '');

    let data = new kiwi.Vue({ data: { themeName: '' } });
    data.themeName = kiwi.themes.currentTheme().name.toLowerCase();

    kiwi.on('theme.change', (event) => {
        data.themeName = kiwi.themes.currentTheme().name.toLowerCase();
    });

    // State per network id ##################################################################
    // Account we are logged in to, from 900 RPL_LOGGEDIN / 901 RPL_LOGGEDOUT
    let accounts = new Map();
    // Account obtained through SASL before the 001 of the connection in progress
    let saslAccounts = new Map();
    // Networks on which the user owns an account (to offer "Connexion" rather than "S'inscrire")
    let hasAccount = new Set();
    // Nick recovery in progress: { nick, timer }
    let recovering = new Map();
    // Networks that just took their nick back: identify silently instead of prompting
    let justRecovered = new Set();
    // Logout asked by the user: forget the stored password on 901
    let logoutRequested = new Set();

    function sameNick(a, b) {
        return (a || '').toLowerCase() === (b || '').toLowerCase();
    }

    function isActive(network) {
        let active = kiwi.state.getActiveNetwork();
        return !!active && active.id === network.id;
    }

    // Closes the mediaviewer only if it is showing one of our dialogs
    function hideDialog(delay = 0) {
        setTimeout(() => {
            if (document.getElementById('nickserv-form')) {
                kiwi.state.$emit('mediaviewer.hide');
            }
        }, delay);
    }

    // Header button #########################################################################
    function registerFn() {
        kiwi.state.$emit('mediaviewer.show', { component: nsregisterdialog });
    }

    function logoutFn() {
        let network = kiwi.state.getActiveNetwork();
        logoutRequested.add(network.id);
        network.ircClient.say('NickServ', 'LOGOUT');
    }

    function loginFn() {
        let network = kiwi.state.getActiveNetwork();
        if (network.password) {
            Utils.identify(network, network.connection.nick, network.password);
            return;
        }
        kiwi.state.$emit('mediaviewer.show', { component: nslogindialog });
    }

    let loginBtn = document.createElement('a');
    let loginBtnFn = null;

    function setButton(icon, text, fn) {
        loginBtn.innerHTML = '<i aria-hidden="true" class="fa ' + icon + '"></i><span>' + text + '</span>';
        // The label is hidden on narrow screens, leaving the icon alone
        loginBtn.title = text;
        if (loginBtnFn) {
            loginBtn.removeEventListener('click', loginBtnFn);
        }
        loginBtnFn = fn;
        loginBtn.addEventListener('click', fn);
    }

    function refreshButton(network) {
        if (!isActive(network)) {
            return;
        }
        if (accounts.has(network.id)) {
            setButton('fa-sign-out', 'Déconnexion', logoutFn);
        } else if (hasAccount.has(network.id) || network.password) {
            setButton('fa-sign-in', 'Connexion', loginFn);
        } else {
            setButton('fa-lock', 'S\'inscrire', registerFn);
        }
    }

    setButton('fa-lock', 'S\'inscrire', registerFn);
    kiwi.addUi('header_channel', loginBtn);

    // Nick recovery #########################################################################
    // After a quick reconnection the previous session may still hold our nick, and Kiwi
    // falls back to nick + digits. NickServ RECOVER kills (or renames) that ghost and, on an
    // IRCd with SVSNICK such as InspIRCd, moves us onto the nick itself. We only send a NICK
    // ourselves as a fallback, if services did not rename us in time.
    const RECOVER_FALLBACK_DELAY = 5000;

    function startRecover(network, nick, loggedIn) {
        recovering.set(network.id, {
            nick,
            timer: setTimeout(() => reclaimNick(network), RECOVER_FALLBACK_DELAY),
        });
        // Without SASL, NickServ may ask us to identify once we are back on the nick
        justRecovered.add(network.id);
        setTimeout(() => justRecovered.delete(network.id), RECOVER_FALLBACK_DELAY + 10000);

        // Logged in through SASL: Anope does not need the password for our own account
        network.ircClient.say('NickServ', 'RECOVER ' + nick + (loggedIn ? '' : ' ' + network.password));
    }

    function stopRecover(network) {
        let entry = recovering.get(network.id);
        if (!entry) {
            return null;
        }
        recovering.delete(network.id);
        clearTimeout(entry.timer);
        return entry;
    }

    // Nick Kiwi falls back to on a 433 before the 001: the wanted nick without its
    // trailing digits, followed by digits (IrcClient 'nick in use')
    function isFallbackNick(nick, wanted) {
        let base = wanted.replace(/\d+$/, '').toLowerCase();
        let lower = (nick || '').toLowerCase();
        return lower.startsWith(base) && /^\d+$/.test(lower.slice(base.length));
    }

    function reclaimNick(network) {
        let entry = stopRecover(network);
        if (!entry || sameNick(network.nick, entry.nick)) {
            return;
        }
        // If the nick is still taken, Kiwi only reports the 433: it does not rename
        // a registered connection, so there is no loop.
        network.ircClient.changeNick(entry.nick);
    }

    kiwi.on('irc.registered', (event, network) => {
        // New connection: we are logged in only if SASL succeeded before the 001
        let saslAccount = saslAccounts.get(network.id);
        saslAccounts.delete(network.id);
        if (saslAccount) {
            accounts.set(network.id, saslAccount);
        } else {
            accounts.delete(network.id);
        }
        stopRecover(network);
        justRecovered.delete(network.id);
        logoutRequested.delete(network.id);
        refreshButton(network);

        // Behind a BNC the 001 carries the nick the bouncer holds upstream, possibly one the
        // user picked on purpose, and connection.nick is the BNC account: never fight it.
        // Otherwise only undo Kiwi's own fallback (nick + digits), not an unrelated nick.
        let wanted = network.connection.nick;
        if (
            network.password && wanted &&
            !network.connection.bncnetid && !network.is_bnc &&
            !sameNick(event.nick, wanted) && isFallbackNick(event.nick, wanted)
        ) {
            startRecover(network, wanted, !!saslAccount);
        }
    });

    kiwi.on('irc.nick', (event, network) => {
        // network.nick is still our previous nick here. Any change of our own nick ends the
        // recovery: either services moved us onto it (SVSNICK), or the user chose another one.
        if (recovering.has(network.id) && sameNick(event.nick, network.nick)) {
            stopRecover(network);
        }
    });

    // SASL / account (IRCv3) ################################################################
    kiwi.on('irc.loggedin', (event, network) => {
        accounts.set(network.id, event.account);
        hasAccount.add(network.id);
        if (!network.ircClient.connection.registered) {
            saslAccounts.set(network.id, event.account);
        }

        // The password typed in a dialog is now confirmed: keep it for SASL and RECOVER
        let pending = Utils.takePending(network);
        if (pending) {
            network.password = pending.password;
            if (pending.nick) {
                network.connection.nick = pending.nick;
            }
        }

        refreshButton(network);
        hideDialog(2000);
    });

    kiwi.on('irc.loggedout', (event, network) => {
        accounts.delete(network.id);
        if (logoutRequested.delete(network.id)) {
            // Otherwise SASL would log us back in on the next connection
            network.password = '';
        }
        refreshButton(network);
    });

    kiwi.on('irc.sasl failed', (event, network) => {
        if (event.reason === 'fail') {
            // The stored password is no longer valid
            network.password = '';
        }
    });

    // NickServ notices ######################################################################
    kiwi.on('irc.notice', (event, network) => {
        if (event.nick !== 'NickServ') {
            return;
        }

        if (event.message.match(IDRe)) {
            hasAccount.add(network.id);
            refreshButton(network);
            if (justRecovered.delete(network.id) && network.password) {
                Utils.identify(network, '', network.password);
            } else {
                kiwi.state.$emit('mediaviewer.show', { component: nsdialog });
            }
        }

        if (event.message.match(WPRe)) {
            let pending = Utils.takePending(network);
            if (pending && pending.password === network.password) {
                // The stored password was refused
                network.password = '';
                refreshButton(network);
            }
            Utils.setValidate(WPText);
        }

        if (event.message.match(ConfirmReqRe)) {
            kiwi.state.$emit('mediaviewer.show', { component: confirmdialog });
        }

        if (event.message.match(InvalidConfirmRe)) {
            Utils.setValidate(InvalidConfirmText);
        }

        if (event.message.match(ENRe) || event.message.match(ValidConfirmRe)) {
            hideDialog();
        }

        if (event.message.match(BadPwdRe)) {
            Utils.clearPending(network);
            Utils.setValidate(BPText);
        }

        if (event.message.match(BadEmailRe)) {
            Utils.clearPending(network);
            Utils.setValidate(event.message);
        }

        if (event.message.match(RegDelayRe)) {
            Utils.clearPending(network);
            Utils.setValidate(event.message, 'warning');
            hideDialog(2000);
        }

        // The dialog is closed by the 900 (irc.loggedin); here we only show the message
        if (event.message.match(ValidPwdRe)) {
            Utils.setValidate(event.message, 'success');
        }

        if (event.message.match(AlreadyIdRe)) {
            Utils.clearPending(network);
            Utils.setValidate(event.message, 'success');
            hideDialog(2000);
        }
    });

    kiwi.on('input.command.nick', (event) => {
        // The user picks a nick during the recovery: do not send our fallback NICK over it
        let network = kiwi.state.getActiveNetwork();
        if (network) {
            stopRecover(network);
            justRecovered.delete(network.id);
        }
        hideDialog();
    });
});
