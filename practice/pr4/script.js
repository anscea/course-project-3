const latin = [
  "Consuetudo est altera natura",
  "Nota bene",
  "Nulla calamitas sola",
  "Per aspera ad astra"
];

const russian = [
  "Привычка - вторая натура",
  "Заметьте хорошо!",
  "Беда не приходит одна",
  "Через тернии к звёздам"
];

const list = document.getElementById("phrases");

document.getElementById("create").addEventListener("click", function () {
  if (latin.length === 0) {
    alert("Фразы закончились");
    return;
  }

  const index = Math.floor(Math.random() * latin.length);
  const number = list.children.length + 1;
  const item = document.createElement("li");
  item.className = number % 2 === 0 ? "class1" : "class2";

  const phrase = document.createElement("span");
  phrase.lang = "la";
  phrase.textContent = latin.splice(index, 1)[0];

  const nestedList = document.createElement("ul");
  const translation = document.createElement("li");
  translation.textContent = russian.splice(index, 1)[0];
  nestedList.append(translation);
  item.append(phrase, nestedList);
  list.append(item);
});

document.getElementById("recolor").addEventListener("click", function () {
  for (let i = 1; i < list.children.length; i += 2) {
    list.children[i].classList.add("bold");
  }
});
