const storageKey = "test-demo-users";

const defaultUsers = [
  { id: 1, name: "张三", department: "技术部", email: "zhangsan@example.com" },
  { id: 2, name: "李四", department: "市场部", email: "lisi@example.com" },
  { id: 3, name: "王五", department: "财务部", email: "wangwu@example.com" }
];

const tableBody = document.querySelector("#user-table-body");
const searchInput = document.querySelector("#search");
const departmentFilter = document.querySelector("#department-filter");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#user-dialog");
const form = document.querySelector("#user-form");
const formError = document.querySelector("#form-error");

let users = loadUsers();
let sortState = { key: "name", direction: "asc" };

function loadUsers() {
  try {
    const savedUsers = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(savedUsers) ? savedUsers : [...defaultUsers];
  } catch {
    return [...defaultUsers];
  }
}

function saveUsers() {
  localStorage.setItem(storageKey, JSON.stringify(users));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function updateDepartmentOptions() {
  const currentValue = departmentFilter.value;
  const departments = [...new Set(users.map((user) => user.department))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "zh-CN"));

  departmentFilter.innerHTML =
    '<option value="">全部部门</option>' +
    departments.map((department) =>
      `<option value="${escapeHtml(department)}">${escapeHtml(department)}</option>`
    ).join("");

  if (departments.includes(currentValue)) {
    departmentFilter.value = currentValue;
  }
}

function getVisibleUsers() {
  const searchText = searchInput.value.trim().toLowerCase();
  const department = departmentFilter.value;

  return users
    .filter((user) => {
      const matchesSearch =
        !searchText ||
        user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText);
      const matchesDepartment = !department || user.department === department;
      return matchesSearch && matchesDepartment;
    })
    .sort((a, b) => {
      const aValue = a[sortState.key].toLocaleLowerCase("zh-CN");
      const bValue = b[sortState.key].toLocaleLowerCase("zh-CN");
      const result = aValue.localeCompare(bValue, "zh-CN");
      return sortState.direction === "asc" ? result : -result;
    });
}

function renderUsers() {
  updateDepartmentOptions();
  const visibleUsers = getVisibleUsers();

  tableBody.innerHTML = visibleUsers.map((user) => `
    <tr>
      <td>${escapeHtml(user.name)}</td>
      <td>${escapeHtml(user.department)}</td>
      <td>${escapeHtml(user.email)}</td>
      <td class="action-cell">
        <button class="delete-button" type="button" data-delete="${user.id}">删除</button>
      </td>
    </tr>
  `).join("");

  resultCount.textContent = visibleUsers.length;
  emptyState.hidden = visibleUsers.length !== 0;
  tableBody.closest(".table-wrap").hidden = visibleUsers.length === 0;
}

function openDialog() {
  form.reset();
  formError.textContent = "";
  dialog.showModal();
  document.querySelector("#name").focus();
}

function closeDialog() {
  dialog.close();
}

document.querySelector("#open-form").addEventListener("click", openDialog);
document.querySelector("#close-form").addEventListener("click", closeDialog);
document.querySelector("#cancel-form").addEventListener("click", closeDialog);
searchInput.addEventListener("input", renderUsers);
departmentFilter.addEventListener("change", renderUsers);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const name = formData.get("name").trim();
  const department = formData.get("department").trim();
  const email = formData.get("email").trim();

  if (!name || !department || !email) {
    formError.textContent = "请填写完整信息。";
    return;
  }

  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    formError.textContent = "该邮箱已存在。";
    return;
  }

  users.push({
    id: Date.now(),
    name,
    department,
    email
  });

  saveUsers();
  closeDialog();
  renderUsers();
});

tableBody.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete]");
  if (!deleteButton) return;

  const id = Number(deleteButton.dataset.delete);
  users = users.filter((user) => user.id !== id);
  saveUsers();
  renderUsers();
});

document.querySelectorAll(".sort-button").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.sort;
    sortState.direction =
      sortState.key === key && sortState.direction === "asc" ? "desc" : "asc";
    sortState.key = key;
    renderUsers();
  });
});

renderUsers();
