function pruebaCreacion() {
  creacionManual(arreglo);
}
function creacionManual(arregloCodigo) {
  let destinationFolder = DriveApp.getFolderById(ID_DESTINATION_FOLDER);
  let nuevoTemplateId = DriveApp.getFileById(TEMPLATE)
    .makeCopy()
    .moveTo(destinationFolder)
    .getId();


  let nuevoTemplate = DocumentApp.openById(nuevoTemplateId);
  let bodyNuevoTemplate = nuevoTemplate.getBody();

  generarTablas(bodyNuevoTemplate, arregloCodigo[0].code, "id_code");
  generarTablas(bodyNuevoTemplate, arregloCodigo[1].operaciones, "id_operaciones");
  generarTablas(bodyNuevoTemplate, arregloCodigo[2].utils, "id_utils");

}



function generarTablas(documento, objeto, idTabla) {

  formatoParametros(objeto[0].parametros);
  //throw new Error("error");
  let parametrosFormateados = "";
  //const body = documento.getBody();
  let tabla = buscarTablaPorMarcador(documento, idTabla);

  
  if (objeto.length == 1) {

    //const primeraTabla = documento.getTables()[numeroTabla];

    // Acceder a la fila 1, columna 2 (Segunda fila, tercera columna)
    let celda = tabla.getCell(0, 1);
    celda.setText(objeto[0].nombreFuncion);

    celda = tabla.getCell(1, 1);
    celda.setText(objeto[0].descripcionFuncion);

    celda = tabla.getCell(2, 1);
    parametrosFormateados = formatoParametros(objeto[0].parametros)
    celda.setText(parametrosFormateados);

    celda = tabla.getCell(3, 1);
    celda.setText(objeto[0].servicios);

    celda = tabla.getCell(4, 1);
    celda.setText(objeto[0].metodosAnidados);

    celda = tabla.getCell(5, 1);
    celda.setText(objeto[0].descripcionManejoExcepciones);

    // Opcional: darle formato solo a esa celda
    celda.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
  }
  else {

    let contador = 0;
    while (contador < objeto.length) {
      const nuevaTabla = tabla.copy();
      
      let celda = nuevaTabla.getCell(0, 1);
      celda.setText(objeto[contador].nombreFuncion);

      celda = nuevaTabla.getCell(1, 1);
      celda.setText(objeto[contador].descripcionFuncion);

      celda = nuevaTabla.getCell(2, 1);
      parametrosFormateados = formatoParametros(objeto[contador].parametros)
      celda.setText(parametrosFormateados);

      celda = nuevaTabla.getCell(3, 1);
      celda.setText(objeto[contador].servicios);

      celda = nuevaTabla.getCell(4, 1);
      celda.setText(objeto[contador].metodosAnidados);

      celda = nuevaTabla.getCell(5, 1);
      celda.setText(objeto[contador].descripcionManejoExcepciones);

      // Opcional: darle formato solo a esa celda
      celda.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);

      const indiceMolde = documento.getChildIndex(tabla);
      documento.insertTable(indiceMolde + 1 + contador, nuevaTabla);
    
      // Opcional: un pequeño espacio entre ellas
      documento.insertParagraph(indiceMolde + 2 + contador, "");

      contador++;
    }

    tabla.removeFromParent();
  }



}





