const latin = [
  "Consuetudo est altera natura",
  "Nota bene",
  "Nulla calamitas sola",
  "Per aspera ad astra",
  "A posse ad esse non valet consequential"
];

const russian = [
  "Привычка - вторая натура",
  "Заметьте хорошо!",
  "Беда не приходит одна",
  "Через тернии к звёздам",
  "По возможному ещё не следует заключать о действительном"
];

const list = document.getElementById("phrases");
const used = new Set();

document.getElementById("create").addEventListener("click", function () {
  if (used.size === latin.length) {
    alert("Фразы закончились");
    return;
  }

  let index;
  do {
    index = Math.floor(Math.random() * latin.length);
  } while (used.has(index));
  used.add(index);

  const number = list.children.length + 1;
  const item = document.createElement("li");
  item.className = number % 2 === 0 ? "class1" : "class2";

  const phrase = document.createElement("span");
  phrase.lang = "la";
  phrase.textContent = latin[index];

  const nestedList = document.createElement("ul");
  const translation = document.createElement("li");
  translation.textContent = russian[index];
  nestedList.append(translation);
  item.append(phrase, nestedList);
  list.append(item);
});

document.getElementById("recolor").addEventListener("click", function () {
  for (let i = 1; i < list.children.length; i += 2) {
    list.children[i].classList.add("bold");
  }
});
