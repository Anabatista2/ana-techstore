<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8"/>
  <xsl:template match="/catalogo">
    <div class="grid" id="cards">
      <xsl:for-each select="producto">
        <article class="card" data-cat="{categoria}" data-name="{nombre}">
          <div class="thumb">
            <xsl:choose>
              <xsl:when test="imagen"><img src="{imagen}" alt="{nombre}" loading="lazy"/></xsl:when>
              <xsl:otherwise><span aria-hidden="true">🔌</span></xsl:otherwise>
            </xsl:choose>
          </div>
          <div class="meta">
            <span class="tag"><xsl:value-of select="categoria"/></span>
            <xsl:choose>
              <xsl:when test="stock=0"><span class="badge bad">Agotado</span></xsl:when>
              <xsl:otherwise><span class="badge ok">Disponible</span></xsl:otherwise>
            </xsl:choose>
          </div>
          <h3><xsl:value-of select="nombre"/></h3>
          <p><xsl:value-of select="descripcion"/></p>
          <p class="price"><xsl:value-of select="precio/@moneda"/> $<xsl:value-of select="format-number(precio,'#,##0.00')"/></p>
          <div class="actions">
            <button type="button" class="btn-sm buy" data-act="buy" data-id="{@id}"><xsl:if test="stock=0"><xsl:attribute name="disabled">disabled</xsl:attribute></xsl:if>Comprar</button>
            <button type="button" class="btn-sm add" data-act="add" data-id="{@id}"><xsl:if test="stock=0"><xsl:attribute name="disabled">disabled</xsl:attribute></xsl:if>🛒 Agregar</button>
          </div>
        </article>
      </xsl:for-each>
    </div>
    <p class="empty hidden" id="empty">No hay productos que coincidan con tu búsqueda.</p>
    <h2>Tabla comparativa</h2>
    <div class="table-wrap" role="region" aria-label="Tabla de productos (desplazable)" tabindex="0">
      <table aria-label="Inventario de productos con precio y stock">
        <caption>Inventario de productos</caption>
        <thead><tr><th scope="col">ID</th><th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col">Stock</th></tr></thead>
        <tbody>
          <xsl:for-each select="producto">
            <tr data-cat="{categoria}" data-name="{nombre}">
              <td><xsl:value-of select="@id"/></td>
              <th scope="row"><xsl:value-of select="nombre"/></th>
              <td><xsl:value-of select="categoria"/></td>
              <td><xsl:value-of select="precio/@moneda"/> $<xsl:value-of select="format-number(precio,'#,##0.00')"/></td>
              <td><xsl:choose><xsl:when test="stock=0">Agotado</xsl:when><xsl:otherwise><xsl:value-of select="stock"/> uds.</xsl:otherwise></xsl:choose></td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
  </xsl:template>
</xsl:stylesheet>
