<template>
    <ns-shell
        icon="fa-sign-in"
        :title="LoginText"
        :submit-text="IDButton"
        :busy-text="IDBusy"
        @submit="onIdentify"
        @close="$emit('close')"
    >
        <div class="field">
            <label class="flbl" for="nickserv-account">{{ AccountLabel }}</label>
            <input
                id="nickserv-account"
                v-model="accountInput"
                class="input"
                type="text"
                autocomplete="username"
            >
        </div>
        <div class="field">
            <label class="flbl" for="nickserv-password">{{ PasswordLabel }}</label>
            <input
                id="nickserv-password"
                v-model="pwdInput"
                class="input"
                type="password"
                autocomplete="current-password"
            >
        </div>
        <template #foot>
            <p class="inline-note bare kiwi-ns-switch">
                <span>Vous n'avez pas encore de compte ?</span>
                <a href="#" class="lnk" @click.prevent="registerFn">Inscrivez-vous</a>
            </p>
        </template>
    </ns-shell>
</template>

<script>
import * as Utils from '../libs/Utils.js';
import nsregisterdialog from './nsregisterdialog.vue';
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
        LoginText: () => Utils.getString('LoginText'),
        IDButton: () => Utils.getString('IDButton'),
        IDBusy: () => Utils.getString('IDBusy'),
        AccountLabel: () => Utils.getString('AccountLabel'),
        PasswordLabel: () => Utils.getString('PasswordLabel'),
    },

    methods: {
        onIdentify: function() {
            let network = kiwi.state.getActiveNetwork();
            Utils.identify(network, this.accountInput, this.pwdInput);
            if (this.accountInput) {
                network.ircClient.changeNick(this.accountInput);
            }
        },
        registerFn: function() {
            kiwi.state.$emit('mediaviewer.show', { component: nsregisterdialog });
        },
    },
};
</script>
