/* What day of your life is it? Worked out here, in the page: the date is
   never sent or stored. Counts as the app does, with the day you were born
   as day 1. */
(function () {
  var input = document.getElementById('born'), out = document.getElementById('answer');
  var canvas = document.getElementById('weeks'), caption = document.getElementById('caption');
  var share = document.getElementById('share'), error = document.getElementById('born-error');
  var DAY = 86400000, n = function (v) { return v.toLocaleString('en-US'); };
  var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  var example = [1992, 2, 14], born = null, message = '';
  input.max = new Date(today).toISOString().slice(0, 10);

  function birthday(b, age) { return Date.UTC(b[0] + age, b[1], b[2]); }
  function ageOf(b) {
    var a = now.getFullYear() - b[0];
    return birthday(b, a) > today ? a - 1 : a;
  }

  /* One row for each year lived, one dot for each week of it. */
  function draw() {
    var b = born || example, age = ageOf(b), cols = 52, rows = age + 1;
    var width = canvas.clientWidth, pitch = width / cols, height = Math.ceil(rows * pitch);
    var ratio = window.devicePixelRatio || 1, css = getComputedStyle(document.documentElement);
    var ink = css.getPropertyValue('--ink'), lived = css.getPropertyValue('--ink-3'), empty = css.getPropertyValue('--dot');
    canvas.width = width * ratio; canvas.height = height * ratio; canvas.style.height = height + 'px';
    var c = canvas.getContext('2d'); c.scale(ratio, ratio);
    var week = Math.min(51, Math.floor((today - birthday(b, age)) / DAY / 7));
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var current = y === age && x === week;
      c.fillStyle = current ? ink : (y === age && x > week) ? empty : lived;
      c.beginPath();
      c.arc((x + .5) * pitch, (y + .5) * pitch, pitch * (current ? .5 : .32), 0, 7);
      c.fill();
    }
    caption.textContent = born
      ? 'One row for each year you have lived, one dot for each week. The large dot is this week.'
      : 'An example: someone aged ' + age + '. One row for each year, one dot for each week.';
    canvas.setAttribute('aria-label', caption.textContent);
  }

  function update() {
    error.hidden = true;
    if (!input.value) { born = null; out.hidden = true; draw(); return; }
    var p = input.value.split('-').map(Number), b = [p[0], p[1] - 1, p[2]], t = Date.UTC(b[0], b[1], b[2]);
    if (p[0] < 1900 || t > today) {
      born = null; out.hidden = true; draw();
      /* A year is briefly 0001 while it is being typed. */
      if (p[0] >= 1000) error.hidden = false;
      return;
    }
    born = b;
    var day = Math.round((today - t) / DAY) + 1, step = day < 1000 ? 100 : 1000;
    var next = Math.ceil((day + 1) / step) * step;
    var when = new Date(t + (next - 1) * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    document.getElementById('number').textContent = 'Day ' + n(day);
    document.getElementById('next').textContent = (ageOf(b) ? 'You are ' + ageOf(b) + '. ' : '') + 'Day ' + n(next) + ' is ' + when + '.';
    message = 'Today is day ' + n(day) + ' of my life. What’s yours?';
    share.textContent = 'Share your day';
    out.hidden = false;
    draw();
  }

  share.addEventListener('click', function () {
    var url = location.href.split(/[?#]/)[0];
    if (navigator.share) { navigator.share({ text: message, url: url }).catch(function () {}); return; }
    navigator.clipboard.writeText(message + ' ' + url).then(
      function () { share.textContent = 'Copied'; },
      function () { share.textContent = 'Couldn’t copy. Try again.'; });
  });
  input.addEventListener('input', update);
  addEventListener('resize', draw);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', draw);
  update();
})();
