(function(root,factory){
    if(typeof module==='object' && module.exports) module.exports=factory();
    else root.StarlinkLiteCore=factory();
})(this,function(){
    'use strict';
    function normalizeServerUrl(value){
        if(typeof value!=='string') throw new Error('Invalid server origin URL');
        var url=value.replace(/^\s+|\s+$/g,'').replace(/\/+$/,'');
        if(!/^https?:\/\/[^\/?#\s]+(?:\/[^?#\s]*)?$/i.test(url) || /@/.test(url.split('/').slice(0,3).join('/'))) {
            throw new Error('Invalid server origin URL');
        }
        return url;
    }
    function isValidAccount(data){
        var u=data && data.user_info;
        return !!(u && (u.auth===1 || u.auth==='1') && (!u.status || u.status==='Active'));
    }
    function streamUrl(origin,username,password,item){
        var base=normalizeServerUrl(origin);
        if(!item || !/^\d+$/.test(String(item.stream_id))) throw new Error('Invalid stream ID');
        var ext=item.container_extension==='ts'?'ts':'m3u8';
        return base+'/live/'+encodeURIComponent(username)+'/'+encodeURIComponent(password)+'/'+item.stream_id+'.'+ext;
    }
    function pickTestChannel(items){
        if(!Array.isArray(items))return null;
        var i,title;
        for(i=0;i<items.length;i++){
            title=String(items[i].name||'').toLowerCase();
            if(title.indexOf('tv cultura')>=0 && title.indexOf('720p')>=0)return items[i];
        }
        for(i=0;i<items.length;i++){
            title=String(items[i].name||'').toLowerCase();
            if(title.indexOf('tv cultura')>=0)return items[i];
        }
        return items.length?items[0]:null;
    }
    // Avoid restarting live streams during normal AVPlay buffering, and cap recovery loops.
    function isStalled(state,now){
        if(!state || typeof state.lastAdvanceAt!=='number')return false;
        if(state.preparingSince>0)return now-state.preparingSince>=30000;
        if(state.bufferingSince>0)return now-state.bufferingSince>=45000;
        return now-state.lastAdvanceAt>=(state.progressEvents>0?15000:20000);
    }
    function shouldReconnect(state,now){
        return !!(state && state.retryCount<3 && isStalled(state,now));
    }
    function isTransientLoginFailure(error){
        return /^(Falha de rede|Tempo esgotado|HTTP (408|429|5[0-9]{2}))$/.test(String(error||''));
    }
    return {normalizeServerUrl:normalizeServerUrl,isValidAccount:isValidAccount,streamUrl:streamUrl,pickTestChannel:pickTestChannel,isStalled:isStalled,shouldReconnect:shouldReconnect,isTransientLoginFailure:isTransientLoginFailure};
});
