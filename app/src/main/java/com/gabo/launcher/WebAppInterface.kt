package com.gabo.launcher

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.provider.Settings
import android.util.Base64
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

class WebAppInterface(private val context: Context) {

    private val iconCache = HashMap<String, String>()

    @JavascriptInterface
    fun listApps(): String {
        val pm = context.packageManager
        val intent = Intent(Intent.ACTION_MAIN, null).apply { addCategory(Intent.CATEGORY_LAUNCHER) }
        val apps = pm.queryIntentActivities(intent, 0)
        val arr = JSONArray()
        for (ri in apps) {
            val pkg = ri.activityInfo.packageName
            if (pkg == context.packageName) continue
            val o = JSONObject()
            o.put("label", ri.loadLabel(pm).toString())
            o.put("pkg", pkg)
            arr.put(o)
        }
        return arr.toString()
    }

    // Devuelve el icono real de la app como imagen (data URI base64)
    @JavascriptInterface
    fun getIcon(pkg: String): String {
        iconCache[pkg]?.let { return it }
        return try {
            val d = context.packageManager.getApplicationIcon(pkg)
            val size = 96
            val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            d.setBounds(0, 0, size, size)
            d.draw(canvas)
            val baos = ByteArrayOutputStream()
            bmp.compress(Bitmap.CompressFormat.PNG, 100, baos)
            bmp.recycle()
            val uri = "data:image/png;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
            iconCache[pkg] = uri
            uri
        } catch (e: Exception) {
            ""
        }
    }

    @JavascriptInterface
    fun launchApp(pkg: String) {
        val launch = context.packageManager.getLaunchIntentForPackage(pkg) ?: return
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(launch)
    }

    @JavascriptInterface
    fun isInstalled(pkg: String): Boolean {
        return context.packageManager.getLaunchIntentForPackage(pkg) != null
    }

    @JavascriptInterface
    fun openUrl(url: String) {
        val i = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
        context.startActivity(i)
    }

    @JavascriptInterface
    fun openSettings() {
        val i = Intent(Settings.ACTION_SETTINGS).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
        context.startActivity(i)
    }

    @JavascriptInterface
    fun openAppInfo(pkg: String) {
        val i = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:$pkg")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(i)
    }
}
