/* hero prism: WebGL light over the photo, rays stretched from the prism to the four words. No scroll linking. */
(() => {
  const hero = document.querySelector('.prism'); if (!hero) return;
  const $ = q => hero.querySelector(q), all = q => [...hero.querySelectorAll(q)];
  const art = $('.hp-art'), img = $('#hp-glass'), canvas = $('#hp-light'), btn = $('.hp-pause');
  let stop = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = () => { hero.classList.toggle('stopped', stop); btn.setAttribute('aria-label', stop ? '光の動きを再開する' : '光の動きを止める'); };
  btn.onclick = () => { stop = !stop; motion(); };
  motion();

  const rays = all('.hp-ray'), words = all('.hp-w'), links = all('.hp-words a');
  function shine() {
    const c = art.getBoundingClientRect(), x = c.left + c.width * .492, y = c.top + c.height * .705;
    words.forEach((w, i) => {
      const e = w.getBoundingClientRect(), r = rays[i], box = r.parentElement.getBoundingClientRect();
      const dx = e.left - x - 1, dy = e.top + e.height * .5 - y;
      Object.assign(r.style, { width: Math.hypot(dx, dy) + 'px', left: x - box.left + 'px', top: y - box.top - 6.5 + 'px', transform: 'rotate(' + Math.atan2(dy, dx) + 'rad)' });
    });
  }
  links.forEach((a, i) => {
    const on = () => rays[i].classList.add('active'), off = () => rays[i].classList.remove('active');
    a.onmouseenter = on; a.onmouseleave = off; a.onfocus = on; a.onblur = off;
  });
  new ResizeObserver(shine).observe(hero); links.forEach(a => new ResizeObserver(shine).observe(a));
  shine(); document.fonts.ready.then(shine);
  links[links.length - 1].addEventListener('animationend', shine); // words slide in; measure again at rest
  addEventListener('resize', shine);

  function optics() {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) { art.classList.add('fallback'); return; }
    const prog = gl.createProgram();
    const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); };
    add(gl.VERTEX_SHADER, `attribute vec2 pt;varying vec2 uv;
 void main(){uv=vec2(pt.x*.5+.5,.5-pt.y*.5);gl_Position=vec4(pt,0.,1.);}`);
    add(gl.FRAGMENT_SHADER, `precision highp float;
 varying vec2 uv;uniform sampler2D plate;uniform float t;uniform vec2 sun;
 float g(float d,float w){float a=d/w;return exp(-a*a);}
 float beam(vec2 p,vec2 a,vec2 b,float w){
 vec2 v=b-a;float h=clamp(dot(p-a,v)/dot(v,v),0.,1.);
 return g(length(p-a-h*v),w);
 }
 float star(vec2 p, vec2 a){
 vec2 d=(p-a)*vec2(1.5,1.);
 d=mat2(.96,.28,-.28,.96)*d;
 return g(length(d),.045)*.58+g(d.y,.0018)*g(d.x,.102)+g(d.x,.0018)*g(d.y,.046);
 }
 void main(){
 vec2 p=uv;
 vec3 c=texture2D(plate,p).rgb;
 vec2 A=vec2(.196,.689), B=vec2(.345,.318), C=vec2(.492,.705), D=vec2(.779,.137), E=vec2(.846,.353);
 float time=t*.72;
 float x=.5+.45*sin(time*.74-.82)+sun.x*.11;
 float sunpos=sin(time*.82+sun.y*.42);
 float spot=p.x-.29*p.y-x+.11;
 float body=smoothstep(.316,.327,p.y+(p.x-.345)*.43)*smoothstep(.0,.012,.705-p.y-(p.x-.492)*1.)*smoothstep(.0,.012,.69-p.y+(p.x-.196)*.055)*smoothstep(0.,.009,p.x-.196+(p.y-.69)*.397)*smoothstep(0.,.01,.779-p.x+(p.y-.137)*.31);
 float rays=g(spot,.064)*.23+g(spot-.056,.009)*.18+g(spot+.1,.026)*.14;
 float rim=beam(p,A,B,.003)+beam(p,B,C,.004)+beam(p,B,D,.004)+beam(p,C,E,.006);
 float strength=.5+.5*cos(time);
 vec2 s1=mix(B,D,clamp(x,.0,1.));
 vec2 s2=mix(C,E,.5+.46*cos(time*.8));
 vec2 s3=mix(A,B,.5+.44*sin(time+.64));
 float flashes=star(p,s1)*(.28+strength*.6)+star(p,s2)*(.75-strength*.55)+star(p,s3)*.53;
 vec2 dir=p-C;dir.y/=1.5;
 float theta=atan(dir.y,max(.00001,dir.x));
 float radius=length(dir);
 float angle=.12+.115*sunpos+.07*sun.y;
 vec3 light=vec3(g(theta-angle+.126,.092),g(theta-angle,.084),g(theta-angle-.128,.092));
 float fan=smoothstep(.003,.088,dir.x)*(1.-smoothstep(.48,.67,radius));
 vec3 spec=light*fan*(.24+.16*strength)+fan*vec3(1.,.94,.86)*g(theta-angle-.09,.012)*.28;
 c*=1.-(.08+.035*sunpos)*body*(1.-g(spot,.28));
 c+=rays*(body+.18)*vec3(.94,.98,1.)+rim*g(spot,.13)*.60;
 c+=flashes*vec3(1.,.95,.78)+spec+star(p,C)*(.46+.42*sin(time*1.5));
 c+=vec3(.92,.95,1.)*g(p.y-.41*p.x-.21-.13*sunpos,.055)*.085;
 gl_FragColor=vec4(c,1.);
 }`);
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, 'pt'); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const clock = gl.getUniformLocation(prog, 't'), sunU = gl.getUniformLocation(prog, 'sun');
    let active = true, last = 0, t = 0, tx = 0, ty = 0, x = 0, y = 0, frame;
    const paint = () => { gl.uniform1f(clock, t); gl.uniform2f(sunU, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const size = () => { canvas.width = Math.min(1536, Math.round(art.clientWidth * Math.min(devicePixelRatio, 1.55))); canvas.height = Math.round(canvas.width / 1.5); gl.viewport(0, 0, canvas.width, canvas.height); paint(); };
    size(); art.classList.add('live');
    const loop = now => {
      if (!active) return;
      if (!stop && now - last > 31) { t += Math.min(.07, (now - last) / 1000); last = now; x += (tx - x) * .11; y += (ty - y) * .11; paint(); }
      frame = requestAnimationFrame(loop);
    };
    hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
    new IntersectionObserver(([e]) => { active = e.isIntersecting; cancelAnimationFrame(frame); if (active) frame = requestAnimationFrame(loop); }).observe(hero);
    addEventListener('resize', size);
    canvas.addEventListener('webglcontextlost', () => { active = false; art.classList.remove('live'); art.classList.add('fallback'); });
  }
  img.decode().then(optics).catch(err => { console.warn(err); art.classList.add('fallback'); });
})();
