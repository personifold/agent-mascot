/**
 * Drives a dotLottie state machine through one text input. A state set before the file has
 * loaded is kept and applied once it loads.
 */
export function dotLottieStatePlayer(player, { machineId, input }) {
    let wanted = 'idle';
    let ready = false;
    const push = () => {
        if (ready)
            void player.stateMachineSetStringInput(input, wanted);
    };
    const onLoad = () => {
        if (!player.isStateMachineRunning) {
            void player.stateMachineLoad(machineId);
            void player.stateMachineStart();
        }
        ready = true;
        push();
    };
    player.addEventListener('load', onLoad);
    if (player.isLoaded)
        onLoad();
    return {
        setState(state) {
            wanted = state;
            push();
        },
        destroy() {
            ready = false;
            player.removeEventListener('load', onLoad);
            void player.destroy();
        },
    };
}
