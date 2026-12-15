import { esc } from "./ui/format.js";
import { startApp } from "./ui/app.js";
import { validateData } from "./validate.js";

const root = document.querySelector("#app");
const errors = validateData();

if (!root) {
  // index.html に #app が無い。
} else if (errors.length) {
  root.innerHTML = `
    <div class="wrap">
      <h1>データの不整合</h1>
      <p>追記したデータが、検査で止まりました。直すまで戦闘は始まりません。</p>
      <ul>${errors.map((error) => `<li>${esc(error)}</li>`).join("")}</ul>
    </div>
  `;
} else {
  startApp(root);
}
