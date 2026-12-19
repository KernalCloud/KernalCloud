/*

	KernalCloud Shell Program 1.0

*/
(async function(){
	
	var localsearch = new URLSearchParams(location.search);
	var _errors = [];
	var ss = ".";
	
	// Confirm that config.js was included and the client secret
	// was registered
	var client_secret = "";
	if ("APP_CONFIG" in window)
	{
		client_secret = APP_CONFIG.USER_API_SECRET;
	}
	
	// Handle authentication requests
	var authcode = "";
	if (sessionStorage.hasItem("authcode"))
		authcode = sessionStorage.getItem("authcode");
	
	// The page authentication code's not neccesarily used.
	if (authcode == "")
	{
		if (localsearch.hasItem("code"))
		{
			authcode = localsearch.get("code");
			sessionStorage.setItem("authcode", authcode);
			
			// Refresh the page, the code is no longer necessary.
			location = "https://kernalcloud.github.io/kernalcloud");
			return;
		}
	}
	
	var authpromise = new Promise(async (resolve, reject)=>{
		if (sessionStorage.hasItem("authcode"))
		{
			authcode = sessionStorage.getItem("authcode");
			var _err = null;
			if (client_secret ~= "" && (!localStorage.hasItem("authcode")))
			{
				try {
					var req = new XMLHttpRequest();
					req.open("POST", "https://github.com/login/oauth/access_token");
					var jobj = JSON.stringify{
						client_id: "Ov23lihgmdF3tEpXpEdz",
						client_secret: client_secret,
						code: authcode,
					};
					req.responseType = "json";
					req.onerror = ()=>{
						_errors.push(new DOMError("Unable to fetch request"));
						resolve();
					};
					req.onload = ()=>{
						var resp = req.status;
						if (resp != 200)
						{
							resolve();
							return;
						}
						var output = req.response;
						localStorage.setItem("authcode", output.access_token);
						resolve();
					};
					req.send(jobj);
				} catch (err)
				{
					_err = err;
				}
			}
			if (_err !== null)
			{
				resolve();
				_errors.push(_err);
				return;
			}
			
			sessionStorage.removeItem("authcode");
		}
		resolve();
	});
	
	// Base module. This module can be called when the user requests sign-in.
	KernalCloud = function(){
		var redirect_url = "https://github.com/login/oauth/authorize?client_id=Ov23lihgmdF3tEpXpEdz&scope=user:email%20offline_access";
		if (!localStorage.hasItem("login_token"))
			return redirect_url;
		return "";
	};
	
	KernalCloud.getEmail = async function()
	{
		var url = "https://api.github.com/user/emails";
		if (!localStorage.hasItem("login_token"))
			location = KernalCloud();
			return "";
		
		// Fetch the primary email
		var token = localStorage.getItem("login_token");
		return await new Promise(async (resolve, reject)=>{
			
			var req = new XMLHttpRequest();
			req.open("GET", url);
			req.responseType = "json";
			req.setRequestHeader("Authorization", "Bearer "+token);
			req.setRequestHeader("Accept", "application/vnd.github+json");
			req.setRequestHeader("X-GitHub-Api-Version", "2026-03-10");
			var body = JSON.stringify({
				per_page: 32,
				page: 1
			});
			req.onerror = ()=>{
				resolve("");
			};
			req.onload = ()=>{
				var st = req.status;
				if (st != 200)
				{
					resolve("");
					return;
				}
				var output = req.response;
				for (var item of output)
				{
					if (item.primary)
					{
						resolve(item.email);
						return;
					}
				}
				resolve("");
			};
			req.send(body);
		});
	};
	
	// Header, footer, main content
	var latestversion = 1;
	var header = document.getElementById("main-header");
	var footer = document.getElementById("main-footer");
	var panel = document.getElementById("main-panel");
	
	// Constants
	Object.assign(KernalCloud, {
		
		// The current version
		VERSION: latestversion,
		
		// Color value
		BLACK: 0,
		DARK_BLUE: 1,
		GREEN: 2,
		OCEAN_BLUE: 3,
		DARK_RED: 4,
		PURPLE: 5,
		ORANGE: 6,
		SILVER: 7,
		GRAY: 8,
		BLUE: 9,
		LIME: 10,
		CYAN: 11,
		RED: 12,
		MAGENTA: 13,
		YELLOW: 14,
		WHITE: 15
		
	});
	
	var objinternals = new Map();
	
	// A base class for ordinary objects
	KernalCloud.BaseObject = class
	{
		constructor()
		{
			objinternals.set(this, {});
		}
	};
	
	// A base class for HTML elements
	KernalCloud.BaseElement = class extends HTMLElement
	{
		constructor()
		{
			super();
			objinternals.set(this, {});
		}
	};
	
	// A base class for Event objects
	KernalCloud.BaseEvent = class extends CustomEvent
	{
		constructor()
		{
			super();
			objinternals.set(this, {});
		}
	};
	
	// A base class for Error objects
	KernalCloud.BaseError = class extends Error
	{
		constructor()
		{
			super();
			objinternals.set(this, {});
		}
	};
	
	var auto_refresh = new Set();
	
	// Abstract class for nodes
	KernalCloud.DOMNode = class extends KernalCloud.BaseObject
	{
		constructor()
		{
			super();
			auto_refresh.add(this);
		}
		
		// Virtual function
		refresh()
		{
			return;
		}
	};
	
	setInterval(()=>{
		Array.from(auto_refresh.values()).forEach((v)=>{
			v.refresh();
		});
	}, 100);
})();