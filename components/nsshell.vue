<template>
    <form id="nickserv-form" class="kiwi-ns-dialog" @submit.prevent="onSubmit">
        <section class="modal" aria-labelledby="nickserv-title">
            <header class="modal-head">
                <span class="modal-sh" aria-hidden="true"><i :class="['fa', icon]" /></span>
                <h2 id="nickserv-title" class="modal-title">{{ title }}</h2>
                <button
                    type="button"
                    class="modal-x"
                    :title="closeText"
                    :aria-label="closeText"
                    @click="$emit('close')"
                >
                    <i class="fa fa-times" aria-hidden="true" />
                </button>
            </header>
            <div class="modal-body">
                <slot />
                <!-- Always rendered so screen readers announce what lands in it -->
                <div class="kiwi-ns-status" role="status" aria-live="polite">
                    <p v-if="status.text" :class="['inline-note', 'block', status.tone]">
                        <i :class="['ic', 'fa', statusIcon]" aria-hidden="true" />
                        <span>{{ status.text }}</span>
                    </p>
                </div>
            </div>
            <footer class="modal-foot">
                <div class="btns end">
                    <slot name="foot" />
                    <button
                        type="submit"
                        :class="['btn-cta', { loading: status.busy }]"
                        :aria-busy="status.busy ? 'true' : 'false'"
                    >
                        <span v-if="status.busy" class="spinner on-accent" aria-hidden="true" />
                        {{ status.busy ? busyText : submitText }}
                    </button>
                </div>
            </footer>
        </section>
    </form>
</template>

<script>
import * as Utils from '../libs/Utils.js';

const STATUS_ICONS = {
    danger: 'fa-exclamation-circle',
    warning: 'fa-exclamation-triangle',
    success: 'fa-check-circle',
    info: 'fa-info-circle',
};

export default {
    props: ['icon', 'title', 'submitText', 'busyText'],

    computed: {
        status: () => Utils.getStatus(),
        statusIcon() {
            return STATUS_ICONS[this.status.tone] || STATUS_ICONS.info;
        },
        closeText: () => Utils.getString('CloseText'),
    },

    created() {
        Utils.clearStatus();
    },

    methods: {
        onSubmit: function() {
            // Enter still submits while the button ignores the pointer
            if (this.status.busy) {
                return;
            }
            Utils.clearStatus();
            Utils.setBusy(true);
            this.$emit('submit');
        },
    },
};
</script>
