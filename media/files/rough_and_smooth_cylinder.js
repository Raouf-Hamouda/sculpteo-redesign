var NU = 200;
var NV = 200;

var amplitude = 0.01;
var frequency = 10;

function F(u, v) {
  var cu = Math.cos((u * 2 * Math.PI) / NU);
  var su = Math.sin((u * 2 * Math.PI) / NU);
  var r = 1.0 - amplitude + amplitude * Math.random();

  if (parseInt(u / (NU / frequency)) % 2) r = 1;

  var x = su * r;
  var y = cu * r;
  var z = 2.0 * (v / NV);
  return [x, y, z];
}

var parametric_primitive = new ParametricSurface(NU, NV, F);

append(parametric_primitive);
