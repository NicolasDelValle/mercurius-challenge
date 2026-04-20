declare global {
  var createMockFile: (filename?: string, content?: string) => Express.Multer.File;

  var createValidCsvContent: () => string;
  var createInvalidCsvContent: () => string;
}

export {};
