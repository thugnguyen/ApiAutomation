import * as fs from 'fs';
import { parse } from 'csv-parse/sync';
import path from 'path/win32';
import { copyFile, readFile, writeFile } from 'fs/promises';

export class JsonUtils {
    readDataFromCSV(filePath: string): Record<string, string>[] {
        if (!fs.existsSync(filePath)) {
            throw new Error(`CSV file not found: ${filePath}`);
        }

        const content = fs.readFileSync(filePath, "utf8");

        const parsedRows = parse(content, {
            columns: true, // Dòng đầu tiên là header
            skip_empty_lines: true, // Bỏ qua dòng trống
            trim: true, // Xóa khoảng trắng đầu/cuối
        }) as Array<Record<string, string | undefined>>;

        return parsedRows.map(
            (row) =>
            Object.fromEntries(
                Object.entries(row).map(([key, value]) => [key, value ?? ""]),
            ) as Record<string, string>,
        );
    }

/**
 * Copy the original Json file to new Json
 * @param sourcePath: testdata/{serviceFolder}/{fileName}.json
 * @param destinationPath: testdata/{serviceFolder}/{fileName = File gốc + copy}.json
 */
copyFile(filePath: string): string{
  const fullFilePath = path.resolve(process.cwd(), filePath);
  const currentFileName = path.basename(fullFilePath);
  const newFileName = "copy_" + currentFileName;
  const destinationPath = path.resolve(
    process.cwd(),
    "testdata/AuthorizedAPI",
    newFileName,
  );
  console.log(`Destination path: ${destinationPath}`);
  if (fs.existsSync(destinationPath)) {
    fs.unlinkSync(destinationPath);
  }
    fs.promises.copyFile(fullFilePath, destinationPath);
  return destinationPath;
}

changeValueByKey(json: string, fieldMap: Map<string, string>): string {
    let jsonString: string = "";
    const jsonObject = JSON.parse(json);
    for (const [key, value] of fieldMap.entries()) {
        if (jsonObject.hasOwnProperty(key)) {
            if (value === "missing") {
                delete jsonObject[key];
        } else if (value === "") {
            jsonObject[key] = "";
        } else if (value === "null") {
            jsonObject[key] = null;
        } else {
            jsonObject[key] = value;
        }
    } else {
        throw new Error(`Key "${key}" not found in the JSON object.`);
    }
    }
    jsonString = JSON.stringify(jsonObject);
    return jsonString;
}

buildDataPath(dataFolder: string, serviceFolder: string, fileName: string): string {
    const filePath = path.join(__dirname, dataFolder, serviceFolder, fileName);
    return filePath;
}

getDataFromJsonFile(filePath: string): Record<string, string> {
  const fullFilePath = path.resolve(process.cwd(), filePath);
  console.log(`Full file path: ${fullFilePath}`);
  const data = fs.readFileSync(fullFilePath, "utf8");
  return JSON.parse(data);
}

writeFile(filePath: string, data: string): void {
  const fullFilePath = path.resolve(process.cwd(), filePath);
  console.log(`Writing to file: ${fullFilePath}`);
  fs.promises.writeFile(fullFilePath, data);
}

createValidationRequestBody(filePath: string, fieldMaps: Map<string, string>): string {
  const newRequestBodyPath = this.copyFile(filePath);
  const requestBody = this.getDataFromJsonFile(newRequestBodyPath);
  const newRequestBody = this.changeValueByKey(
    JSON.stringify(requestBody),
    fieldMaps
  );
  this.writeFile(newRequestBodyPath, newRequestBody);
  return newRequestBody;
}

}