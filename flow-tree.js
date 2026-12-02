/* HTML nodes carry the labels and keyboard focus. SVG draws only the connections. */
var FlowTree = (function () {
  "use strict";

  // Each rectangle is an occupied area relative to the centre of its branch.
  // Comparing their vertical ranges lets short branches share a lane with a deeper neighbour.
  function pack(boxes, gap) {
    var occupied = [];
    boxes.forEach(function (box) {
      var dx = 0;
      box.shape.forEach(function (rect) {
        occupied.forEach(function (other) {
          if (rect.top < other.bottom && rect.bottom > other.top) {
            dx = Math.max(dx,other.right + gap - rect.left);
          }
        });
      });
      box.dx = dx;
      box.shape.forEach(function (rect) {
        occupied.push({left:rect.left+dx,right:rect.right+dx,top:rect.top,bottom:rect.bottom});
      });
    });
    var centre = boxes[boxes.length-1].dx / 2;
    boxes.forEach(function (box) { box.dx -= centre; });
    occupied.forEach(function (rect) { rect.left -= centre; rect.right -= centre; });
    return occupied;
  }

  function layout(roots, viewportWidth) {
    var compact = viewportWidth < 710, padding = compact ? 7 : 10;
    var gap = 6, outerGap = compact ? 8 : 12;
    var unit = Math.max(124, Math.min(163, Math.floor((viewportWidth - 2*padding - 3*gap - 2*outerGap)/6)));
    var directionWidth = Math.min(168,unit+15,Math.floor((viewportWidth - 2*padding - 2*outerGap)/3));
    var nodes = [], beds = [], pools = 0;
    function countPools(n) {
      if (n.kind === "dispatcher" && n.children.length) { pools++; }
      else { n.children.forEach(countPools); }
    }
    roots.forEach(countPools);
    var columns = Math.max(2,Math.min(4,Math.floor((viewportWidth-44)/(Math.max(3,pools+2)*68))));
    var cellWidth = 64, cellGap = 3, inset = 4;
    function size(n) {
      if (n.kind === "worker") { return [cellWidth,n.otherDate ? 34 : 23]; }
      if (n.kind === "direction") { return [directionWidth,43]; }
      if (n.kind === "group") { return [unit,41]; }
      var width = unit;
      if (n.kind === "operation") { width = n.title.length > 12 ? Math.max(151,unit) : Math.max(116,unit-10); }
      return [width,52 + (n.error ? 25 : 0)];
    }
    function measure(node, depth) {
      var dimensions = size(node), w = dimensions[0], h = dimensions[1];
      var box = {node:node,depth:depth,width:w,height:h,dx:0,dy:0,shape:[{left:-w/2,right:w/2,top:0,bottom:h}]};
      nodes.push(box);
      box.children = node.children.map(function (child) { return measure(child,depth+1); });
      if (!box.children.length) { return box; }
      var top = h + (depth === 0 ? 20 : 15);
      if (node.kind === "dispatcher") {
        var cols = Math.min(columns,box.children.length);
        var bedWidth = inset*2 + cols*cellWidth + (cols-1)*cellGap;
        var y = top + inset;
        for (var start=0; start<box.children.length; start+=cols) {
          var rowHeight = 0;
          box.children.slice(start,start+cols).forEach(function (child,i) {
            child.dx = -bedWidth/2 + inset + cellWidth/2 + i*(cellWidth+cellGap);
            child.dy = y;
            rowHeight = Math.max(rowHeight,child.height);
          });
          y += rowHeight+cellGap;
        }
        box.bed = {top:top,width:bedWidth,height:y-cellGap+inset-top};
        box.shape.push({left:-bedWidth/2,right:bedWidth/2,top:h,bottom:top+box.bed.height});
        beds.push(box);
      } else if (node.kind === "group" && box.children[0].node.kind === "operation") {
        // Service operations share a vertical connector alongside their cards.
        box.stack = true;
        var side = 9, rowWidth = Math.max.apply(null,box.children.map(function (child) { return child.width; })), next = top;
        var stackWidth = rowWidth+side;
        box.children.forEach(function (child) {
          child.width = rowWidth; child.dx = side/2; child.dy = next; next += child.height+4;
        });
        box.shape.push({left:-stackWidth/2,right:stackWidth/2,top:h,bottom:next-4});
      } else {
        var profile = pack(box.children,gap);
        box.children.forEach(function (child) { child.dy = top; });
        var first = box.children[0], last = box.children[box.children.length-1];
        box.shape.push({left:Math.min(0,first.dx),right:Math.max(0,last.dx),top:h,bottom:top});
        profile.forEach(function (r) {
          box.shape.push({left:r.left,right:r.right,top:top+r.top,bottom:top+r.bottom});
        });
      }
      return box;
    }
    var rootBoxes = roots.map(function (n) { return measure(n,0); });
    var occupied = pack(rootBoxes,outerGap);
    var left = Infinity, right = -Infinity, bottom = 0;
    occupied.forEach(function (r) { left = Math.min(left,r.left); right = Math.max(right,r.right); bottom = Math.max(bottom,r.bottom); });
    function place(box,cx,y) {
      box.x = Math.round(cx-box.width/2); box.y = Math.round(y);
      box.children.forEach(function (child) { place(child,cx+child.dx,y+child.dy); });
    }
    rootBoxes.forEach(function (box) { place(box,padding-left+box.dx,padding); });
    return {roots:rootBoxes,nodes:nodes,beds:beds,width:Math.ceil(right-left)+padding*2,height:Math.ceil(bottom)+padding*2};
  }

  function connections(scene) {
    var parts = [];
    function path(tone, d, extra, attrs) {
      parts.push('<path class="wire wire-' + tone + (extra ? ' '+extra : '') + '" d="' + d + '"' + (attrs || '') + '/>');
    }
    scene.beds.forEach(function (box) {
      var bed = box.bed, cx = box.x+box.width/2, y = box.y+bed.top;
      parts.push('<rect class="worker-bed bed-' + box.node.tone + '" data-owner="' + box.node.id + '" x="' + (cx-bed.width/2) + '" y="' + y + '" width="' + bed.width + '" height="' + bed.height + '" rx="5"/>');
    });
    scene.nodes.forEach(function (parent) {
      if (!parent.children.length) { return; }
      var sx = parent.x+parent.width/2, sy = parent.y+parent.height, tone = parent.node.tone;
      var owner = ' data-parent="' + parent.node.id + '"';
      if (parent.bed) {
        path(tone,"M"+sx+" "+sy+"V"+(parent.y+parent.bed.top),"pool-link",owner);
        return;
      }
      var railX;
      if (parent.stack) {
        railX = parent.children[0].x-7;
        var end = parent.children[parent.children.length-1], bendY = sy+6;
        path(tone,"M"+sx+" "+sy+"V"+bendY+"H"+railX+"V"+(end.y+end.height/2),"service-rail",owner);
      }
      parent.children.forEach(function (child) {
        var ty, tx, d, tip;
        if (parent.stack) {
          tx = child.x-1; ty = child.y+child.height/2;
          d = "M"+railX+" "+ty+"H"+tx;
          tip = "M"+(tx-3)+" "+(ty-2.5)+"L"+tx+" "+ty+" "+(tx-3)+" "+(ty+2.5);
        } else {
          tx = child.x+child.width/2; ty = child.y-1; var bend = Math.round((ty-sy)*.7);
          d = "M"+sx+" "+sy+"C"+sx+" "+(sy+bend)+" "+tx+" "+(ty-bend)+" "+tx+" "+(ty-2);
          tip = "M"+(tx-3)+" "+(ty-4)+"L"+tx+" "+ty+" "+(tx+3)+" "+(ty-4);
        }
        path(tone,d,"branch-link",owner+' data-child="'+child.node.id+'"');
        path(tone,tip,"wire-tip");
      });
    });
    return '<svg class="flow-wires" width="' + scene.width + '" height="' + scene.height + '" viewBox="0 0 ' + scene.width + ' ' + scene.height + '" aria-hidden="true" focusable="false">' + parts.join("") + '</svg>';
  }

  var stateGlyph = {running:"play",stopped:"stop",error:"warning",done:"check"};
  function workerFace(n, ui) {
    var esc = ui.esc;
    var hint = n.id + " · " + n.statusText + " · " + n.stamp + (n.error ? " · "+n.error : "");
    var date = n.otherDate ? '<small class="worker-date">'+esc(n.otherDate)+'</small>' : "";
    return '<div class="flow-face worker-face chip-' + n.status + '" title="' + esc(hint) + '"><span class="worker-mark">' + ui.icon(stateGlyph[n.status]) + '</span><span class="worker-time">' + date + esc(n.clock) + '</span></div>';
  }
  function nodeFace(n,box,focusId,ui) {
    if (n.kind === "worker") { return workerFace(n,ui); }
    var esc = ui.esc, icon = ui.icon;
    var narrow = n.kind === "direction" && box.width < 127;
    var disclosure = n.canExpand ? '<span class="flow-disclose" aria-hidden="true">' + (n.expanded ? "−" : "+") + '</span>' : "";
    var glyph = n.canExpand ? '<button type="button" class="flow-glyph flow-info" data-action="task" data-key="' + n.id + '" tabindex="' + (n.id === focusId ? 0 : -1) + '" aria-label="Сведения: ' + esc(n.label) + '" title="Сведения: ' + esc(n.label) + '">' + icon(n.glyph) + '</button>' : '<span class="flow-glyph">' + icon(n.glyph) + '</span>';
    var top = '<div class="flow-top">' + glyph + '<strong class="flow-title" title="'+esc(n.label)+'">' + esc(n.title) + '</strong></div>';
    var shortCount = narrow || (box.width < 150 && (n.status === "stopped" || n.childErrors));
    var amount = n.amount ? '<span class="flow-amount" title="' + esc(n.amount) + '">' + esc(shortCount ? n.shortAmount : n.amount) + '</span>' : "";
    var state = '<span class="flow-state state-' + n.status + '" title="' + esc(n.statusText) + '">' + esc(n.statusText) + '</span>';
    var alert = n.childErrors ? '<span class="child-errors" title="' + esc(n.childErrors) + '">' + icon("warning") + '</span>' : "";
    var meta = '<div class="flow-meta">' + state + alert + amount + disclosure + '</div>';
    var started = n.stamp ? '<div class="flow-stamp" title="Начало · ' + esc(n.stamp) + '">' + esc(n.stamp) + '</div>' : "";
    var error = n.error ? '<div class="flow-error" title="' + esc(n.error) + '">' + esc(n.error) + '</div>' : "";
    return '<div class="flow-face' + (narrow ? ' narrow-face' : '') + '" title="' + esc(n.label) + '">' + top + meta + started + error + '</div>';
  }
  function renderBranch(box, parent, index, siblings, focusId, ui) {
    var n = box.node, level = box.depth+1, left = box.x-(parent ? parent.x : 0), top = box.y-(parent ? parent.y : 0);
    var pos = "left:"+left+"px;top:"+top+"px;width:"+box.width+"px;height:"+box.height+"px";
    var expanded = n.canExpand ? ' aria-expanded="' + n.expanded + '"' : "";
    var label = n.label + ", " + n.statusText + (n.amount ? ", " + n.amount : "") + (n.childErrors ? ", " + n.childErrors : "") + (n.stamp ? ", начало " + n.stamp : "");
    var children = "";
    if (box.children.length) {
      children = '<div role="group"' + (box.bed ? ' aria-label="Подчинённые потоки"' : '') + '>' + box.children.map(function (child,i) { return renderBranch(child,box,i,box.children.length,focusId,ui); }).join("") + '</div>';
    }
    return '<div id="flow-' + n.id + '" class="flow-item kind-' + n.kind + ' tone-' + n.tone + (n.error ? " problem-leaf" : "") + (n.highlight ? " located" : "") + '" style="' + pos + '" role="treeitem" aria-level="' + level + '" aria-posinset="' + (index+1) + '" aria-setsize="' + siblings + '" aria-label="' + ui.esc(label) + '"' + expanded + ' tabindex="' + (n.id === focusId ? 0 : -1) + '" data-key="' + n.id + '" data-action="graph-node">' + nodeFace(n,box,focusId,ui) + children + '</div>';
  }
  function revealFocus(view, el) {
    var r = el.getBoundingClientRect(), v = view.getBoundingClientRect();
    if (r.left < v.left+8) { view.scrollLeft -= v.left+8-r.left; }
    if (r.right > v.right-8) { view.scrollLeft += r.right-v.right+8; }
    if (r.top < v.top+8) { view.scrollTop -= v.top+8-r.top; }
    if (r.bottom > v.bottom-8) { view.scrollTop += r.bottom-v.bottom+8; }
  }
  function focus(id, scroll) {
    var el = document.getElementById("flow-"+id);
    if (!el) { return; }
    var view = document.getElementById("flow-view");
    var old = view.querySelector('.flow-item[tabindex="0"]');
    function tabIndex(node,value) {
      node.tabIndex = value;
      var info = node.firstChild.querySelector(".flow-info"); if (info) { info.tabIndex = value; }
    }
    if (old && old !== el) { tabIndex(old,-1); }
    tabIndex(el,0);
    try { el.focus({preventScroll:true}); } catch (ignore) { el.focus(); }
    if (scroll) {
      revealFocus(view,el);
      var r = el.getBoundingClientRect(), barBottom = document.querySelector(".form-bar").getBoundingClientRect().bottom;
      if (r.top < barBottom+6) { window.scrollBy(0,r.top-barBottom-6); }
      else if (r.bottom > window.innerHeight-6) { window.scrollBy(0,r.bottom-window.innerHeight+6); }
    }
  }
  function bounds(id) {
    var node = id && document.getElementById("flow-"+id);
    return node ? node.getBoundingClientRect() : null;
  }
  function scaleView(view,size,anchor,before) {
    var paper = view.firstElementChild, plane = paper.firstElementChild;
    var width = Math.max(200,view.clientWidth), fit = Math.min(1,width/plane.offsetWidth);
    var scale = size === "fit" ? fit : size === "auto" ? Math.max(.85,fit) : size;
    var scaledWidth = Math.ceil(plane.offsetWidth*scale), paperWidth = Math.max(scaledWidth,width);
    paper.style.width = paperWidth+"px"; paper.style.height = Math.ceil(plane.offsetHeight*scale)+"px";
    plane.style.left = Math.floor((paperWidth-scaledWidth)/2)+"px";
    plane.style.webkitTransform = plane.style.transform = "scale("+scale+")";
    if (before) {
      var after = bounds(anchor);
      if (after) { view.scrollLeft += after.left-before.left; view.scrollTop += after.top-before.top; }
    }
    view.classList[view.scrollWidth > view.clientWidth+1 || view.scrollHeight > view.clientHeight+1 ? "add" : "remove"]("can-pan");
    return scale;
  }
  function zoom(view,size,anchor) { return scaleView(view,size,anchor,bounds(anchor)); }
  function draw(view, roots, size, focusId, anchor, ui) {
    var before = bounds(anchor), hadFocus = view.contains(document.activeElement);
    var scene = layout(roots,Math.max(200,view.clientWidth));
    if (!scene.nodes.some(function (box) { return box.node.id === focusId; })) { focusId = roots[0].id; }
    var branches = scene.roots.map(function (box,i) { return renderBranch(box,null,i,scene.roots.length,focusId,ui); });
    view.innerHTML = '<div class="flow-paper"><div class="flow-plane" role="tree" aria-label="Дерево фоновых заданий" style="width:' + scene.width + 'px;height:' + scene.height + 'px">' + connections(scene) + branches.join("") + '</div></div>';
    var scale = scaleView(view,size,anchor,before);
    if (hadFocus) { focus(focusId,false); }
    return scale;
  }
  // Touch uses native scrolling. A desktop user can drag the space between nodes.
  function pan(ev) {
    var view = document.getElementById("flow-view");
    if (!view || ev.button !== 0 || !view.contains(ev.target) || !view.classList.contains("can-pan")) { return; }
    for (var node=ev.target; node && node !== view; node=node.parentNode) {
      if (node.getAttribute && (node.getAttribute("role") === "treeitem" || node.getAttribute("data-action"))) { return; }
    }
    var x=ev.clientX, y=ev.clientY, left=view.scrollLeft, top=view.scrollTop;
    view.classList.add("panning"); ev.preventDefault();
    function move(e) { view.scrollLeft = left+x-e.clientX; view.scrollTop = top+y-e.clientY; }
    function release() { view.classList.remove("panning"); document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",release); window.removeEventListener("blur",release); }
    document.addEventListener("mousemove",move); document.addEventListener("mouseup",release); window.addEventListener("blur",release);
  }
  document.addEventListener("mousedown",pan);
  return {draw:draw, focus:focus, zoom:zoom, workerFace:workerFace};
}());
