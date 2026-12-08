<template>
    <ns-shell
        icon="fa-lock"
        :title="RegisterText + ' ' + currentNick"
        :submit-text="RegButton"
        :busy-text="RegBusy"
        @submit="onRegister"
        @close="$emit('close')"
    >
        <p class="surface-intro">
            Inscription gratuite et sans engagement.<br>
            L'inscription permet de protéger votre pseudo.
        </p>
        <div class="field">
            <label class="flbl" for="nickserv-email">{{ EmailLabel }}</label>
            <input
                id="nickserv-email"
                v-model="accountInput"
                class="input"
                type="text"
                inputmode="email"
                autocomplete="email"
            >
        </div>
        <div class="field">
            <label class="flbl" for="nickserv-password">{{ PasswordLabel }}</label>
            <input
                id="nickserv-password"
                v-model="pwdInput"
                class="input"
                type="password"
                autocomplete="new-password"
            >
        </div>
        <template #foot>
            <p class="inline-note bare kiwi-ns-switch">
                <span>Vous avez déjà un compte ?</span>
                <a href="#" class="lnk" @click.prevent="loginFn">Connectez-vous</a>
            </p>
        </template>
    </ns-shell>
</template>

<script>
import * as Utils from '../libs/Utils.js';
import nslogindialog from './nslogindialog.vue';
import nsshell from './nsshell.vue';

export default {
    components: {
        'ns-shell': nsshell,
    },

    data: function data() {
        return {
            accountInput: '',
            pwdInput: '',
        };
    },

    computed: {
        currentNick: () => {
            let net = kiwi.state.getActiveNetwork();
            return net.ircClient.user.nick;
        },
        RegisterText: () => Utils.getString('RegisterText'),
        RegButton: () => Utils.getString('RegButton'),
        RegBusy: () => Utils.getString('RegBusy'),
        EmailLabel: () => Utils.getString('EmailLabel'),
        PasswordLabel: () => Utils.getString('PasswordLabel'),
    },

    methods: {
        onRegister: function() {
            Utils.register(kiwi.state.getActiveNetwork(), this.pwdInput, this.accountInput);
        },
        loginFn: function() {
            kiwi.state.$emit('mediaviewer.show', { component: nslogindialog });
        },
    },
};
</script>
