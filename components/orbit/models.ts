// Local coordinates use the floor as the XY plane and height as Z.
export type Material = "stone" | "slab" | "glass" | "screen" | "wood" | "water" | "wall" | "fabric" | "brass" | "rug";
export type Point = [number, number, number];
export type Block = {
  lo: Point; hi: Point; material: Material; divisions: number; cutaway?: "x" | "y";
};
export type Model = { width: number; depth: number; height: number; blocks: Block[]; lamps: Point[] };

export function createModel(drawing: string): Model | null {
  const blocks: Block[] = [];
  const lamps: Point[] = [];
  function box(x: number,y: number,z: number,w: number,d: number,h: number,
               material: Material = "stone", divisions = 0, cutaway?: "x"|"y") {
    blocks.push({lo:[x,y,z],hi:[x+w,y+d,z+h],material,divisions,cutaway});
  }
  function base(width: number,depth: number,height: number) {
    box(0,0,0,width,depth,6,"slab",10);
    return {width,depth,height,blocks,lamps};
  }

  if (drawing === "/services/residence.svg") {
    const house = base(292,226,158);
    box(15,14,6,256,160,8,"slab");
    box(23,26,14,230,119,64,"glass",10);
    box(19,145,14,55,12,64,"wood",17);
    box(192,145,14,36,13,64,"stone");
    box(253,42,14,6,40,64,"wood",12);
    box(32,16,14,91,10,64,"stone");
    box(14,50,14,9,46,64,"wood",12);
    box(12,10,78,260,155,7,"slab");
    box(33,28,85,206,96,65,"glass",9);
    box(30,124,85,62,8,65,"wood",18);
    box(202,124,85,42,8,65);
    box(239,38,85,6,86,65,"wood",20);
    box(73,18,85,54,10,65,"wood",15);
    box(23,67,85,10,33,65);
    box(16,11,150,249,137,8,"slab");
    box(18,159,85,248,1,18,"screen",8);
    box(265,12,85,1,147,18,"screen",5);
    for(let i=0;i<3;i++) box(80,174+i*4,6,90,4,6-i*2,"slab");
    box(16,193,6,260,25,1,"water");
    return house;
  }
  if (drawing === "/services/commercial.svg") {
    const office = base(235,187,246);
    box(15,15,6,205,156,8,"slab");
    for(let n=0;n<5;n++){
      const z=14+43*n;
      box(32,31,z,166,118,38,"glass",9);
      for(let i=0;i<10;i++) {
        if(i>1) box(30+i*18.4,149,z,3,6,38);
        box(30+i*18.4,25,z,3,6,38);
      }
      for(let i=0;i<9;i++){
        box(198,29+i*14.6,z,5,3,38);
        box(27,29+i*14.6,z,5,3,38);
      }
      box(24,149,z,38,15,38,"wood",10);
      box(21,21,z+38,191,142,5,"slab");
    }
    box(44,44,229,103,70,14);
    box(51,52,243,89,54,3,"glass",11);
    box(78,164,52,101,18,4,"slab");
    for(let i=0;i<4;i++) box(73,171+4*i,6,114,4,8-i*2,"slab");
    return office;
  }
  if (drawing === "/services/interior.svg") {
    const room = base(275,220,165);
    // Fade near partitions on the reverse side like an architectural cutaway.
    box(4,4,6,264,6,118,"wall",0,"y");
    box(4,10,6,6,200,118,"wall",0,"x");
    box(12,10,6,70,2,118,"wood",15,"y");
    box(96,10,6,135,6,107,"stone",0,"y");
    box(123,16,41,86,4,47,"glass",0,"y");
    box(93,16,6,144,24,21,"wood",5);
    for(let i=0;i<5;i++) box(10,26,7+i*25,18,104,3,"slab",0,"x");
    box(27,23,6,3,3,119,"brass",0,"x");
    box(27,130,6,3,3,119,"brass",0,"x");
    box(43,58,6,197,135,1,"rug");
    for(let i=0;i<2;i++){
      const y=67+46*i;
      box(57,y,7,40,44,14,"fabric");
      box(57,y,21,9,44,23,"fabric");
      box(66,y,21,31,41,7,"fabric");
    }
    box(122,83,7,62,36,17,"wood");
    box(116,80,24,74,43,3,"slab");
    box(125,88,27,21,16,3,"stone");
    box(98,146,7,129,42,14,"fabric");
    for(let i=0;i<3;i++) box(105+i*38,146,21,37,32,8,"fabric");
    box(98,179,21,129,9,26,"fabric");
    box(98,146,21,7,33,14,"fabric");
    box(220,146,21,7,33,14,"fabric");
    for(let i=0;i<3;i++) lamps.push([128+i*28,94,103-16*i]);
    return room;
  }
  return null;
}
