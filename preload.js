const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('api', {
    test: () => console.log("Preload works!")
});
