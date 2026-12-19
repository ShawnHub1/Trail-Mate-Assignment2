<script lang="ts">
  import { API_BASE_URL } from "$app/env/public";
  import { loggedInUser } from "#lib/runes.svelte.js";
  import Message from "#lib/ui/Message.svelte";

  let name = $state("");
  let description = $state("");
  let difficulty = $state("");
  let category = $state("");
  let distanceKm = $state("");
  let latitude = $state("");
  let longitude = $state("");
  let message = $state("");
  let successMessage = $state("");
  let saving = $state(false);

  async function addTrail(event: SubmitEvent) {
    event.preventDefault();
    message = "";
    successMessage = "";

    if (!loggedInUser.token) {
      message = "Please log in before adding a trail.";
      return;
    }

    if ((latitude === "") !== (longitude === "")) {
      message = "Enter both coordinates, or leave both blank.";
      return;
    }

    const place = {
      name: name.trim(),
      description: description.trim(),
      difficulty,
      category: category.trim(),
      distanceKm: distanceKm === "" ? null : Number(distanceKm),
      latitude: latitude === "" ? null : Number(latitude),
      longitude: longitude === "" ? null : Number(longitude)
    };

    saving = true;

    try {
      const response = await fetch(`${API_BASE_URL}/api/places`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${loggedInUser.token}`
        },
        body: JSON.stringify(place)
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        message = result.message ?? "Could not save the trail.";
        return;
      }

      successMessage = "Trail added successfully.";
      name = "";
      description = "";
      difficulty = "";
      category = "";
      distanceKm = "";
      latitude = "";
      longitude = "";
    } catch {
      message = "Could not connect to the Trail Mate API.";
    } finally {
      saving = false;
    }
  }
</script>

<div class="box">
  {#if message}
    <Message {message} />
  {/if}

  {#if successMessage}
    <div class="notification is-success">{successMessage}</div>
  {/if}

  <form onsubmit={addTrail}>
    <div class="field">
      <label class="label" for="trail-name">Place name</label>
      <input
        class="input"
        id="trail-name"
        bind:value={name}
        maxlength="100"
        required
      />
    </div>

    <div class="field">
      <label class="label" for="trail-description">Description</label>
      <textarea
        class="textarea"
        id="trail-description"
        bind:value={description}
        maxlength="2000"
      ></textarea>
    </div>

    <div class="field">
      <label class="label" for="trail-difficulty">Difficulty</label>
      <div class="select">
        <select id="trail-difficulty" bind:value={difficulty}>
          <option value="">Choose a difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Moderate">Moderate</option>
          <option value="Hard">Hard</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label class="label" for="trail-category">Category</label>
      <input
        class="input"
        id="trail-category"
        bind:value={category}
        maxlength="60"
        placeholder="For example, hiking or waterfall"
      />
    </div>

    <div class="field">
      <label class="label" for="trail-distance">Distance (km)</label>
      <input
        class="input"
        id="trail-distance"
        type="number"
        bind:value={distanceKm}
        min="0.1"
        step="0.1"
      />
    </div>

    <div class="field">
      <label class="label" for="trail-latitude">Latitude</label>
      <input
        class="input"
        id="trail-latitude"
        type="number"
        bind:value={latitude}
        min="-90"
        max="90"
        step="any"
      />
    </div>

    <div class="field">
      <label class="label" for="trail-longitude">Longitude</label>
      <input
        class="input"
        id="trail-longitude"
        type="number"
        bind:value={longitude}
        min="-180"
        max="180"
        step="any"
      />
      <p class="help">Enter both coordinates or leave both blank.</p>
    </div>

    <button class="button is-success" type="submit" disabled={saving}>
      {saving ? "Saving..." : "Add trail"}
    </button>
  </form>
</div>
