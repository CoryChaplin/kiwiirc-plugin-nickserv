<template>
    <ns-shell
        icon="fa-lock"
        :title="IDTitle"
        :submit-text="IDButton"
        :busy-text="IDBusy"
        @submit="onIdentify"
        @close="$emit('close')"
    >
        <p class="surface-intro">{{ IDText }}</p>
        <div class="field">
            <label class="flbl" for="nickserv-password">{{ PasswordLabel }}</label>
            <input
                id="nickserv-password"
                v-model="pwdInput"
                class="input"
                type="password"
                autocomplete="current-password"
                required
            >
        </div>
    </ns-shell>
</template>

<script>
import * as Utils from '../libs/Utils.js';
import nsshell from './nsshell.vue';

export default {
    components: {
        'ns-shell': nsshell,
    },

    data: function data() {
        return {
            pwdInput: '',
        };
    },

    computed: {
        IDTitle: () => Utils.getString('IDTitle'),
        IDText: () => Utils.getString('IDText'),
        IDButton: () => Utils.getString('IDButton'),
        IDBusy: () => Utils.getString('IDBusy'),
        PasswordLabel: () => Utils.getString('PasswordLabel'),
    },

    methods: {
        onIdentify: function() {
            Utils.identify(kiwi.state.getActiveNetwork(), '', this.pwdInput);
        },
    },
};
</script>
