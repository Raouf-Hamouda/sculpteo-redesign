var sphere = new Sphere();
var cylinder = new Cylinder(0.5, 2);

sphere.color(0, 0, 1);
cylinder.color(0, 1, 0);

sphere.difference(cylinder);
sphere.difference(cylinder.rotate(90, 0, 0));
sphere.difference(cylinder.rotate(0, 0, 90));

append(sphere);
