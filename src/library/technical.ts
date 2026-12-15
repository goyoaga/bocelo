import { convertToExcalidrawElements } from '@excalidraw/excalidraw';

// The converter accepts null as well as an array; extract only the array element type.
type Skeleton = NonNullable<Parameters<typeof convertToExcalidrawElements>[0]>[number];
type Point = [number, number];
const rect = (x:number,y:number,w:number,h:number):Skeleton => ({type:'rectangle',x,y,width:w,height:h});
const oval = (x:number,y:number,w:number,h:number):Skeleton => ({type:'ellipse',x,y,width:w,height:h});
const line = (...p:Point[]):Skeleton => {
  const [x,y]=p[0];
  return {type:'line',x,y,points:p.map(([a,b])=>[a-x,b-y] as Point)};
};
// Original, monochrome vector geometry. Each symbol is composed of native editable elements.
const catalog: [string,string,string,Skeleton[]][] = [
 ['server','Servidor','Server',[rect(8,10,48,18),rect(8,34,48,18),oval(13,16,5,5),oval(13,40,5,5),line([24,19],[48,19]),line([24,43],[48,43])]],
 ['database','Base de datos','Database',[oval(10,6,44,16),line([10,14],[10,48],[17,55],[47,55],[54,48],[54,14]),line([10,30],[17,37],[47,37],[54,30])]],
 ['cloud','Nube','Cloud',[line([13,49],[7,42],[8,32],[17,27],[20,15],[31,10],[42,15],[46,24],[56,26],[60,36],[55,47],[13,49])]],
 ['storage','Almacenamiento','Storage',[rect(7,20,50,32),line([7,20],[17,8],[47,8],[57,20]),oval(43,38,6,6),line([14,41],[32,41])]],
 ['network','Red','Network',[rect(25,6,14,14),rect(5,44,14,14),rect(45,44,14,14),line([32,20],[32,32],[12,32],[12,44]),line([32,32],[52,32],[52,44])]],
 ['security','Seguridad','Security',[line([32,5],[54,14],[52,38],[43,51],[32,58],[21,51],[12,38],[10,14],[32,5]),line([21,31],[29,39],[43,23])]],
 ['web','Web','Web',[rect(5,9,54,38),line([5,19],[59,19]),line([32,47],[32,56]),line([20,56],[44,56]),line([26,26],[18,33],[26,40]),line([38,26],[46,33],[38,40])]],
 ['mobile','Móvil','Mobile',[rect(17,5,30,54),line([23,13],[41,13]),oval(29,48,6,6)]],
 ['internet','Internet','Internet',[oval(5,5,54,54),oval(20,5,24,54),line([6,32],[58,32]),line([12,18],[52,18]),line([12,46],[52,46])]],
 ['api','API','API',[rect(6,18,19,28),rect(39,18,19,28),line([25,26],[39,26]),line([25,38],[39,38]),line([30,13],[35,13],[35,51],[30,51])]],
 ['code','Código','Code',[line([20,16],[5,32],[20,48]),line([44,16],[59,32],[44,48]),line([38,8],[26,56])]],
 ['terminal','Terminal','Terminal',[rect(5,9,54,46),line([5,19],[59,19]),line([15,27],[24,35],[15,43]),line([30,43],[48,43])]],
 ['spreadsheet','Hoja de cálculo','Spreadsheet',[rect(8,6,48,52),line([8,20],[56,20]),line([8,33],[56,33]),line([8,46],[56,46]),line([24,20],[24,58]),line([40,20],[40,58])]],
 ['bi','BI','BI',[line([8,8],[8,56],[58,56]),rect(16,35,9,21),rect(31,23,9,33),rect(46,12,9,44)]],
 ['metrics','Métricas','Metrics',[line([7,8],[7,56],[59,56]),line([14,46],[26,32],[37,39],[54,13]),oval(51,10,6,6)]],
 ['process','Proceso','Process',[rect(19,5,26,13),line([32,18],[32,25]),line([32,25],[46,35],[32,45],[18,35],[32,25]),line([32,45],[32,51]),rect(19,51,26,9)]],
 ['filter','Filtro','Filter',[line([5,9],[59,9],[39,33],[39,52],[25,58],[25,33],[5,9])]],
 ['etl','ETL','ETL',[rect(4,8,19,15),rect(41,41,19,15),line([23,15],[49,15],[49,33],[43,27]),line([49,33],[55,27]),line([41,49],[15,49],[15,31],[9,37]),line([15,31],[21,37])]],
 ['user','Usuario','User',[oval(21,5,22,22),line([8,57],[9,46],[16,36],[32,31],[48,36],[55,46],[56,57],[8,57])]],
 ['team','Equipo','Team',[oval(10,9,16,16),oval(38,9,16,16),line([3,50],[5,35],[18,29],[30,35],[32,50],[3,50]),line([32,50],[34,35],[46,29],[59,35],[61,50],[32,50])]],
 ['mail','Correo','Mail',[rect(5,12,54,40),line([5,12],[32,34],[59,12]),line([5,52],[23,28]),line([59,52],[41,28])]],
 ['chat','Chat','Chat',[line([7,9],[57,9],[57,43],[31,43],[18,56],[18,43],[7,43],[7,9]),oval(16,23,5,5),oval(29,23,5,5),oval(42,23,5,5)]],
 ['company','Empresa','Company',[rect(9,8,46,50),rect(26,44,12,14),rect(16,15,9,9),rect(39,15,9,9),rect(16,30,9,9),rect(39,30,9,9)]],
 ['agent','Agente IA','AI agent',[rect(9,19,46,33),line([32,19],[32,9]),oval(29,3,6,6),oval(17,27,8,8),oval(39,27,8,8),line([23,43],[41,43]),line([4,29],[9,29]),line([55,29],[60,29])]],
 ['calendar','Calendario','Calendar',[rect(6,12,52,45),line([6,24],[58,24]),line([18,5],[18,18]),line([46,5],[46,18]),rect(16,32,8,8),rect(29,32,8,8),rect(42,32,8,8)]],
 ['tasks','Tareas','Tasks',[rect(11,10,42,49),rect(23,5,18,11),line([17,27],[21,31],[27,23]),line([31,28],[46,28]),line([17,44],[21,48],[27,40]),line([31,45],[46,45])]],
 ['check','Validación','Check',[oval(5,5,54,54),line([17,32],[28,43],[47,21])]],
 ['alert','Alerta','Alert',[line([32,5],[60,55],[4,55],[32,5]),line([32,21],[32,37]),oval(29,43,6,6)]],
 ['folder','Carpeta','Folder',[line([5,14],[25,14],[31,21],[59,21],[59,54],[5,54],[5,14])]],
 ['settings','Configuración','Settings',[oval(13,13,38,38),oval(25,25,14,14),line([32,4],[32,13]),line([32,51],[32,60]),line([4,32],[13,32]),line([51,32],[60,32]),line([12,12],[19,19]),line([45,45],[52,52]),line([12,52],[19,45]),line([45,19],[52,12])]]
];
export function technicalLibrary(spanish:boolean) {
 return catalog.map(([id,es,en,shapes])=>({
  id:'drawvoco-'+id, status:'published' as const, created:0, name:spanish?es:en,
  elements:convertToExcalidrawElements(shapes.map(shape=>({...shape,strokeColor:'#1e1e1e',roughness:0,strokeWidth:2,groupIds:['drawvoco-group-'+id]})),{regenerateIds:true})
 }));
}
