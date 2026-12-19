<script lang="ts">
  import { loggedInUser } from "#lib/runes.svelte.js";
</script>

<nav class="navbar is-full-width">
  <div class="container">
    <div class="navbar-brand">
      <a class="navbar-item" href="/">
        <span class="icon"> <i class="fas fa-map-marker-alt"></i></span><span class="icon mr-1">
        </span><span><strong>Trail Mate</strong> </span>
      </a>
    </div>
    <div id="navbarMenu" class="navbar-menu">
      <div class="navbar-end">
        <a class="navbar-item" href="/Trail"> Add Trail </a>
        <a class="navbar-item" href="/report"> Report </a>
        <a class="navbar-item" href="/Logout"> Logout [{loggedInUser.email}]</a>
      </div>
      <div></div>
    </div>
  </div>
</nav>
