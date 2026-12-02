var MAXLEVEL = 6;

function fractal_tree(level) {
  var c = new Cylinder(0.1, 1);
  c.color(0.5, 0.2 + (0.8 * level) / MAXLEVEL, 0);

  if (level < MAXLEVEL) {
    var c1 = fractal_tree(level + 1)
      .translate(0, 0, 0.66)
      .scale(0.5)
      .rotate(0, 45, 0);
    var c2 = fractal_tree(level + 1)
      .translate(0, 0, 0.66)
      .scale(0.5)
      .rotate(0, -45, 0);
    c.append(c1);
    c.append(c2);
  }

  return c;
}

append(fractal_tree(0));
