<script lang="ts">
  import { goto } from "$app/navigation";
  import { API_BASE_URL } from "$app/env/public";
  import { loggedInUser } from "#lib/runes.svelte.js";  
  import Message from "#lib/ui/Message.svelte";
  import UserCredentials from "#lib/ui/UserCredentials.svelte";

  let email = $state("");
  let password = $state("");
  let message = $state("");
  let submitting = $state(false);

  async function login() {
    message = "";
    submitting = true;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        token?: string;
        user?: { email?: string };
      };

      if (!response.ok || !result.token || !result.user) {
        message = result.message ?? "Invalid email or password.";
        return;
      }

      loggedInUser.email = result.user.email ?? email;
      loggedInUser.token = result.token;
      await goto("/Trail");
    } catch {
      message = "Could not connect to the Trail Mate API.";
    } finally {
      submitting = false;
    }
  }
</script>

<div class="box">
  {#if message}
    <Message {message} />
  {/if}
  <UserCredentials bind:email bind:password />
  <button onclick={login} class="button is-success is-fullwidth" disabled={submitting}>
    {submitting ? "Logging in..." : "Log In"}
  </button>
</div>
