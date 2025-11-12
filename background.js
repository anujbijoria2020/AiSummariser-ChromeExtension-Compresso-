chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension installed");
    chrome.storage.sync.get(["geminiApiKey"],async(result)=>{
        if(!result.geminiApiKey){
            chrome.tabs.create({url:"option.html"});
        }
    })
});

