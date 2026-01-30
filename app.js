import {createServer} from "http";
import path from "path"
import { writeFile } from "fs/promises";
import {readFile} from "fs/promises"
import crypto from "crypto";
// import { log } from "console";

const PORT=3001;
const DataFile = path.join( "data", "links.json");



const serverFile=async(res, filePath, ContentType)=>{
    try{
        const data=await readFile(filePath);
        res.writeHead(200,{"Content-Type":ContentType})
        res.end(data);
    }catch(error){
        res.writeHead(404,{"Content-Type":"text/plain"});
        res.end("404 page not Found")
    }
};

const loadLinks=async()=>{
    try{
        const data=await readFile(DataFile, "utf-8");
         if (!data) return {};
         return JSON.parse(data);
  
    }
    catch(error){
        if(error.code==="ENOENT"){
            await writeFile(DataFile,JSON.stringify({}));
            return {};
        }
        throw error;
    }
}

const saveLinks=async(links)=>{
     await writeFile(DataFile,JSON.stringify(links));
     }
              
const server=createServer(async(req,res)=>{
     if(req.method==="GET"){
        if(req.url==="/"){
            return serverFile(res, path.join("public","main.html"), "text/html")
        }
        else if(req.url==="/main.css"){
            return serverFile(res, path.join("public","main.css"),"text/css")
        }
        else if(req.url==="/links"){
            const links=await loadLinks();
            res.writeHead(200,{"content-type":"application/json"});
            return res.end(JSON.stringify(links));
        }
        else{
            const links=await loadLinks();
            const shortCode=req.url.slice(1);
            if(links[shortCode]){
                res.writeHead(302,{location:links[shortCode]});
                return res.end()
            }
        }
    } 

     if(req.method==="POST" && req.url==="/Shorten"){
            
        const links=await loadLinks();
        
        let body="";
            req.on("data",(chunk)=>{
                body+=chunk;
            });

            req.on("end",async()=>{
                const{url,shortCode}=JSON.parse(body);
                if(!url){
                    res.writeHead(400,{"Content-Type":"text/plain"});
                    return res.end("URL is required");
                }
                const finalShortCode=shortCode||crypto.randomBytes(4).toString("hex");

                if(links[finalShortCode]){
                    res.writeHead(400,{"content-type":"text/plain"});
                    return res.end("Short Code aleady exist!! Please Choose another")

                }

                links[finalShortCode]=url;

                await saveLinks(links);

                res.writeHead(200,{"Content-Type":"text/plain"});
                res.end();
                
            });
            return;
        }
        res.writeHead(404,{"Content-Type":"text/plain"})
        res.end("404 Page not Found")
    // }
})

server.listen(PORT,()=>{
    console.log(`Server is Running at ${PORT} `);
    
})