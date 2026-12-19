<script lang="ts">
  import { goto } from "$app/navigation";
  import { API_BASE_URL } from "$app/env/public";
  import { loggedInUser } from "#lib/runes.svelte.js";
  import Message from "#lib/ui/Message.svelte";
  import UserCredentials from "#lib/ui/UserCredentials.svelte";
  import UserDetails from "#lib/ui/UserDetails.svelte";

  let firstName = $state("");
  let lastName = $state("");
  let email = $state("");
  let password = $state("");
  let message = $state("");
  let submitting = $state(false);

  async function signup(event: SubmitEvent) {
    event.preventDefault();
    message = "";
    submitting = true;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password })
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        token?: string;
        user?: { email?: string };
      };

      if (!response.ok || !result.token || !result.user) {
        message = result.message ?? "Could not create your account.";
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
  <form onsubmit={signup}>
    <UserDetails bind:firstName bind:lastName />
    <UserCredentials bind:email bind:password />
    <button type="submit" class="button is-success is-fullwidth" disabled={submitting}>
      {submitting ? "Creating account..." : "Sign Up"}
    </button>
  </form>
  <p class="has-text-centered">
    Already have an account? <a href="/login" data-cy="login-redirect">Login Here</a>
  </p>
</div>
