/**
 * Configuración de la Cuenta de Servicio
 */
function getServiceAccountToken() {
  const service = OAuth2.createService('VertexAI_SA')
    .setTokenUrl('https://oauth2.googleapis.com/token')
    /*.setPrivateKey(SERVICE_ACCOUNT_JSON.private_key)
    .setIssuer(SERVICE_ACCOUNT_JSON.client_email)*/
    .setPrivateKey(PRIVATE_KEY)
    .setIssuer(CLIENT_EMAIL)
    .setPropertyStore(PropertiesService.getScriptProperties())
    .setScope('https://www.googleapis.com/auth/cloud-platform');

  if (service.hasAccess()) {
    return service.getAccessToken();
  } else {
    Logger.log('Error de acceso: ' + service.getLastError());
    return null;
  }
}

/**
 * Extrae el contenido de un archivo .txt de Google Drive.
 * @param {string} fileId El ID del archivo de Drive.
 * @return {string} El contenido del archivo como texto.
 */
function extraerTextoDeArchivo(fileId) {
  try {
    //https://drive.google.com/file/d/1zWPToOFOs-N95wDf1JotyQQL5dAMib5o/view?usp=drive_link
    fileId = "1zWPToOFOs-N95wDf1JotyQQL5dAMib5o";
    // 1. Obtener el archivo mediante su ID
    const archivo = DriveApp.getFileById("1k1tVruwx3AaxsjciR8nCazPjYEmFdui_");
    
    // 2. Obtener el contenido como un "Blob" (Binary Large Object)
    const blob = archivo.getBlob();
    
    // 3. Convertir el contenido del blob a un string de texto
    // Por defecto usa codificación UTF-8
    const contenidoStr = blob.getDataAsString();

    Logger.log(contenidoStr);
    
    return contenidoStr;
  } catch (e) {
    Logger.log("Error al extraer el archivo: " + e.toString());
    throw new Error("No se pudo leer el archivo. Verifica el ID y los permisos.");
  }
}

// Ejemplo de uso:
function pruebaExtraer() {
  const id = "";
  const texto = extraerTextoDeArchivo(id);
  console.log("Longitud del código: " + texto.length + " caracteres.");

  
}
function usarVertexAiConServiceAccount() {
  const project = 'pe-lowcodeinterno-cld-01';
  const location = 'us-central1';
  const modelId = 'gemini-2.5-flash'; 
  //https://drive.google.com/file/d/1Cvr6fdoCwbtsoIL06i_bBeR1VM7lpprq/view?usp=drive_link
  const fileId = '1Cvr6fdoCwbtsoIL06i_bBeR1VM7lpprq';

  //
  // --- CONFIGURACIÓN DEL PROMPT ---
  const instruccionesSistema = "Analiza el siguien código que te esto pasando. Esta dividido en apartados. Cada apartado se identifica con '-------------------apartado----------'. Énfasis: Tienes que devolver un arreglo que contenga un objeto por cada apartado que se está solicitando. Es decir, tu arreglo va a tener un objeto 'code' y otro 'operaciones' y las propiedades de cada uno de esos objetos deben los objetos que se te solicitan en la parte de abajo. Sólo devuelve lo que se está pidiendo y nada más. No necesito ninguna palabra que no te esté pidiendo: no 'json', no 'aquí está el resultado'. Nada de eso. Tampoco quiero formato markdown. Únicamente necesito texto. Cuando vayas a explicar fragmentos de código, no uses backticks, ni '', mejor usa *. No uses caracteres de formato de texto como saltos de linea ni demás cosas que no te estoy pidiendo";
  const miPregunta = `-----------------------------------------------------code-------------------------------------------------
describe el flujo y el orden en el que se van ejecutando las funciones. Para cada función indica (si aplica, no te inventes cosas): parámetros, servicios o bibliotecas de apps script que usa, métodos que tiene anidados y cómo se manejan las exepciones. Devuelve toda la solicitud en un arreglo de objetos JSON. Cada objeto json debe tener la siguiente estructura (un objeto por cada función).
{
    "nombreFuncion":"nombre de la función",
    "descripcionFuncion":"descripción de la función",
    "parametros":[{"parametroUno":"descripcion"},{"parametroDos":"descripcion"},...,{"parametroN":"descripcion"}],
    "servicios":["servicioUno","servicioDos",...,"servicioN"],
    "metodosAnidados":["metodoUno","metodoDos",...,"metodoN"]
    "descripcionManejoExcepciones":"descripción"
}


-----------------------------------------------------operaciones---------------------------------------
Haz una descripción técnica de lo que se hace en este código. Es decir, describe cada uno de los métodos. Para cada función indica: parámetros, servicios o bibliotecas de apps script que usa que usa, métodos que tiene anidados y cómo se manejan las exepciones. Devuelve toda la solicitud en un arreglo de objetos JSON. Cada objeto json debe tener la siguiente estructura (un objeto por cada función):
{
    "nombreFuncion":"nombre de la función",
    "descripcionFuncion":"descripción de la función",
    "parametros":[{"parametroUno":"descripcion"},{"parametroDos":"descripcion"},...,{"parametroN":"descripcion"}],
    "servicios":["servicioUno","servicioDos",...,"servicioN"],
    "metodosAnidados":["metodoUno","metodoDos",...,"metodoN"]
    "descripcionManejoExcepciones":"descripción"
}


-----------------------------------------------------utils----------------------------------------------------------------
Haz una descripción técnica de lo que se hace en este código. Es decir, describe cada uno de los métodos. Para cada función indica: parámetros, servicios o bibliotecas de apps script que usa que usa, métodos que tiene anidados y cómo se manejan las exepciones. Devuelve toda la solicitud en un un arreglo de objetos JSON. Cada objeto json debe tener la siguiente estructura (un objeto por cada función):
{
    "nombreFuncion":"nombre de la función",
    "descripcionFuncion":"descripción de la función",
    "parametros":[{"parametroUno":"descripcion"},{"parametroDos":"descripcion"},...,{"parametroN":"descripcion"}],
    "servicios":["servicioUno","servicioDos",...,"servicioN"],
    "metodosAnidados":["metodoUno","metodoDos",...,"metodoN"]
    "descripcionManejoExcepciones":"descripción"
}`;
  // --------------------------------

  const token = getServiceAccountToken();
  if (!token) return;

  const repoContent = DriveApp.getFileById(fileId).getBlob().getDataAsString();
  //Logger.log(repoContent);
  //throw("error");
  const baseUrl = `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}`;
  const modelPath = `projects/${project}/locations/${location}/publishers/google/models/${modelId}`;

  try {
    // 1. CREAR EL CACHÉ CON INSTRUCCIONES DE SISTEMA
    const cacheUrl = `${baseUrl}/cachedContents`;
    const cachePayload = {
      "model": modelPath,
      "systemInstruction": {
        "parts": [{ "text": instruccionesSistema }]
      },
      "contents": [{
        "role": "user",
        "parts": [{ "text": repoContent }]
      }],
      "ttl": "3600s"
    };

    const cacheResponse = UrlFetchApp.fetch(cacheUrl, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + token },
      payload: JSON.stringify(cachePayload),
      muteHttpExceptions: true
    });

    const cacheData = JSON.parse(cacheResponse.getContentText());
    if (cacheResponse.getResponseCode() !== 200) {
      Logger.log('Error creando caché: ' + cacheResponse.getContentText());
      return;
    }

    const cacheName = cacheData.name;
    Logger.log('Caché listo: ' + cacheName);

    // 2. HACER LA PREGUNTA ESPECÍFICA (Generate Content)
    const predictUrl = `https://${location}-aiplatform.googleapis.com/v1/${modelPath}:generateContent`;
    const predictPayload = {
      "contents": [{
        "role": "user",
        "parts": [{ "text": miPregunta }]
      }],
      "cachedContent": cacheName
    };

    const predictResponse = UrlFetchApp.fetch(predictUrl, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + token },
      payload: JSON.stringify(predictPayload),
      muteHttpExceptions: true
    });

    const finalResult = JSON.parse(predictResponse.getContentText());
    
    if (finalResult.candidates && finalResult.candidates[0].content.parts[0].text) {
      Logger.log('--- ANÁLISIS DE GEMINI ---');
      //Logger.log(finalResult.candidates[0].content.parts[0].text);
      //let resultado = JSON.parse(finalResult.candidates[0].content.parts[0].text);
      let resultado = finalResult.candidates[0].content.parts[0].text;
      //DocumentApp.openById("1X-p-5RJBEmmXbcVVkGfn9JCFrZQHdmsRxPOfWrHNEaI").getBody().replaceText("json",resultado);
      Logger.log(resultado)
      creacionManual(JSON.parse(resultado));
    } else {
      Logger.log('Respuesta inesperada: ' + predictResponse.getContentText());
    }

  } catch (e) {
    Logger.log('Error: ' + e.toString());
    Logger.log('Error: ' + e.stack);
  }
}