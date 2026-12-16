function search() {
  const searchbar = document.querySelector(".nav-search__input, .searchbar");
  if (!searchbar) return;
  let searchbarVal = searchbar.value.toLowerCase();
  let gameNames = document.getElementsByClassName("game");
  let results = 0;
  for (let t = 0; t < gameNames.length; t++) {
    // textContent avoids forcing a layout per card, unlike innerText.
    if (gameNames[t].textContent.toLowerCase().includes(searchbarVal)) {
      gameNames[t].style.display = "inline-block";
      results++;
    } else {
      gameNames[t].style.display = "none";
    }
  }
}

document.addEventListener("keydown", function (e) {
  if (
    [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
      "Control",
      "Alt",
    ].includes(e.key) ||
    e.metaKey
  )
    return;

  if (
    e.target &&
    ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
  ) {
    return;
  }

  let searchbar = document.querySelector(".nav-search__input, .searchbar");
  if (searchbar) searchbar.focus();
});
