document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft =
          details.max_participants - details.participants.length;

        // Create participants HTML with delete icons instead of bullet points
        const participantsHTML =
          details.participants.length > 0
            ? `<div class="participants-section">
              <h5>Participants:</h5>
              <ul class="participants-list">
                ${details.participants
                  .map(
                    (email) =>
                      `<li><span class="participant-email">${email}</span><button class="delete-btn" data-activity="${name}" data-email="${email}">❌</button></li>`
                  )
                  .join("")}
              </ul>
            </div>`
            : `<p><em>No participants yet</em></p>`;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          <div class="participants-container">
            ${participantsHTML}
          </div>
          <button class="register-btn" data-activity="${name}">Register Student</button>
        `;

        activitiesList.appendChild(activityCard);
      });

      // Add event listeners to delete buttons
      document.querySelectorAll(".delete-btn").forEach((button) => {
        button.addEventListener("click", async (e) => {
          const activity = button.getAttribute("data-activity");
          const email = button.getAttribute("data-email");
          if (confirm(`Remove ${email} from ${activity}?`)) {
            await removeParticipant(activity, email);
          }
        });
      });

      // Add event listeners to register buttons
      document.querySelectorAll(".register-btn").forEach((button) => {
        button.addEventListener("click", async (e) => {
          const activity = button.getAttribute("data-activity");
          const email = prompt("Bitte gib deine Schul-E-Mail-Adresse ein:");
          if (email && email.includes("@")) {
            await registerParticipant(activity, email);
          } else {
            alert("Bitte eine gültige E-Mail-Adresse eingeben.");
          }
        });
      });
    } catch (error) {
      activitiesList.innerHTML = `<p class="error">Failed to load activities.</p>`;
    }
  }

  // Function to register a participant
  async function registerParticipant(activity, email) {
    try {
      const response = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity, email }),
      });
      const result = await response.json();
      if (result.success) {
        messageDiv.textContent = `Erfolgreich für ${activity} angemeldet!`;
        messageDiv.classList.remove("hidden");
        fetchActivities();
      } else {
        messageDiv.textContent = result.message || "Anmeldung fehlgeschlagen.";
        messageDiv.classList.remove("hidden");
      }
    } catch (error) {
      messageDiv.textContent = "Fehler bei der Anmeldung.";
      messageDiv.classList.remove("hidden");
    }
  }

  // Function to remove a participant
  async function removeParticipant(activity, email) {
    try {
      const response = await fetch("/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity, email }),
      });
      const result = await response.json();
      if (result.success) {
        fetchActivities();
      } else {
        alert(result.message || "Entfernen fehlgeschlagen.");
      }
    } catch (error) {
      alert("Fehler beim Entfernen.");
    }
  }

  // Initial fetch
  fetchActivities();
});
