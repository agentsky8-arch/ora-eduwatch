const dateLabel = document.querySelector('.eyebrow');

if (dateLabel) {
  const today = new Date();
  const formatted = today.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  dateLabel.textContent = `Updated ${formatted}`;
}

const navItems = document.querySelectorAll('.nav-item');
navItems.forEach((item) => {
  item.addEventListener('click', () => {
    navItems.forEach((button) => button.classList.remove('active'));
    item.classList.add('active');
  });
});

const absenceForm = document.querySelector('#absence-form');
const absenceList = document.querySelector('#absence-list');
const absenceCount = document.querySelector('#absence-count');
const absences = [];

function renderAbsences() {
  absenceList.replaceChildren();
  absences.forEach((absence, index) => {
    const item = document.createElement('li');
    item.className = 'absence-entry';
    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = absence.student;
    const reason = document.createElement('small');
    reason.textContent = absence.reason || 'No reason provided';
    details.append(name, reason);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove absence for ${absence.student}`);
    remove.addEventListener('click', () => {
      absences.splice(index, 1);
      renderAbsences();
    });
    item.append(details, remove);
    absenceList.append(item);
  });
  absenceCount.textContent = `${absences.length} absent`;
}

absenceForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const studentInput = absenceForm.elements.student;
  const reasonInput = absenceForm.elements.reason;
  const student = studentInput.value.trim();
  if (!student) {
    studentInput.focus();
    return;
  }
  absences.push({ student, reason: reasonInput.value });
  absenceForm.reset();
  studentInput.focus();
  renderAbsences();
});
