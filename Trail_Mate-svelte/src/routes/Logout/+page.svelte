<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { loggedInUser } from "#lib/runes.svelte.js";

  onMount(() => {
    loggedInUser.email = "";
    loggedInUser.token = "";
    void goto("/");
  });
</script>
