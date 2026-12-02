Netoile = 6;
Nboule = 3;

function crochet(X) {
  X.union(new Sphere(5).translate(0, 0, 50));
  X.difference(new Cylinder(2, 10).rotate(90, 0, 0).translate(0, 0, 50));
  return X;
}

function branche() {
  var c;

  c = new Cylinder(1, 50);
  c.append(new Cylinder(1, 20, 10).rotate(30, 0, 0).translate(0, -5, 15));
  c.append(new Cylinder(1, 20, 10).rotate(-30, 0, 0).translate(0, 5, 15));

  return c.translate(0, 0, 25);
}

function etoile(n) {
  var e = branche();
  for (var i = 1; i < n; i++) {
    e.append(branche().rotate((360.0 * i) / n, 0, 0));
  }
  return e;
}

function boule(n, m) {
  var b = etoile(n);
  for (var i = 1; i < m; i++) {
    b.append(etoile(n).rotate(0, (360.0 * i) / m, 0));
  }
  return b;
}

append(crochet(boule(Netoile, Nboule)));
