// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Coffee Rating page: lists the coffees, sends votes to the server and shows the count the server saved.
const list = document.getElementById("items");
const message = document.getElementById("message");
let items = [];

// Picture and one-line description for each coffee (the server only stores id, name and votes).
const INFO = {
  "Filter Kaapi": { icon: "/static/icons/filter-kaapi.svg", description: "South Indian coffee with chicory, brewed in a steel filter and mixed with hot milk." },
  "Espresso": { icon: "/static/icons/espresso.svg", description: "A small, strong shot made by pushing hot water through finely ground coffee." },
  "Cappuccino": { icon: "/static/icons/cappuccino.svg", description: "Espresso with steamed milk and a thick layer of milk foam." },
  "Cold Brew": { icon: "/static/icons/cold-brew.svg", description: "Coffee steeped in cold water for many hours: smooth and less bitter." },
  "Cafe Mocha": { icon: "/static/icons/cafe-mocha.svg", description: "Espresso, chocolate and steamed milk." },
  "Iced Latte": { icon: "/static/icons/iced-latte.svg", description: "Espresso and cold milk over ice." },
};

function render() {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  list.replaceChildren();
  sorted.forEach((item, index) => {
    const li = document.createElement("li");
    if (index === 0 && item.votes > 0) li.className = "leader";   // the coffee in front

    const info = INFO[item.name];
    if (info) {
      const img = document.createElement("img");
      img.src = info.icon;
      img.alt = "";                       // decorative: the name is next to it
      li.append(img);
    }

    const text = document.createElement("div");
    text.className = "name";
    const name = document.createElement("span");
    name.textContent = item.name;
    text.append(name);
    if (info) {
      const small = document.createElement("small");
      small.textContent = info.description;
      text.append(small);
    }

    const votes = document.createElement("span");
    votes.className = "votes";
    votes.textContent = `${item.votes} ${item.votes === 1 ? "vote" : "votes"}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Vote";
    button.setAttribute("aria-label", `Vote for ${item.name}`);
    button.addEventListener("click", () => vote(item.id));

    li.append(text, votes, button);
    list.append(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");
  if (result.ok && Array.isArray(result.data)) {
    message.textContent = "";
    items = result.data;
    render();
  } else {
    message.textContent = errorText(result.data);
    message.className = "error";
  }
}

async function vote(id) {
  const result = await api("POST", `/items/${id}/vote`);
  if (result.ok) {
    // use the count the server saved, not a number counted in the browser
    items = items.map((item) => (item.id === result.data.id ? result.data : item));
    message.textContent = "";
    render();
  } else {
    message.textContent = errorText(result.data);
    message.className = "error";
  }
}

loadItems();
